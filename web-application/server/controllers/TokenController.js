/******************************************************************************
 *
 *  Communities -- Non-profit, cooperative social media
 *  Copyright (C) 2022 - 2024 Daniel Bingham
 *
 *  This program is free software: you can redistribute it and/or modify
 *  it under the terms of the GNU Affero General Public License as published
 *  by the Free Software Foundation, either version 3 of the License, or
 *  (at your option) any later version.
 *
 *  This program is distributed in the hope that it will be useful,
 *  but WITHOUT ANY WARRANTY; without even the implied warranty of
 *  MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 *  GNU Affero General Public License for more details.
 *
 *  You should have received a copy of the GNU Affero General Public License
 *  along with this program.  If not, see <https://www.gnu.org/licenses/>.
 *
 ******************************************************************************/
const {
    AuthenticationService,
    EmailService,
    SessionService,
    TokenService,

    TokenDAO,
    UserDAO,

    ServiceError,
    DAOError
} = require('@communities/backend')
const { validation } = require('@communities/shared')

const BaseController = require('./BaseController')

const ControllerError = require('../errors/ControllerError')

module.exports = class TokenController extends BaseController {

    constructor(core) {
        super(core)

        this.database = core.database
        this.logger = core.logger
        this.config = core.config

        this.authenticationService = new AuthenticationService(core)
        this.emailService = new EmailService(core)
        this.sessionService = new SessionService(core)
        this.tokenService = new TokenService(core)

        this.tokenDAO = new TokenDAO(core)
        this.userDAO = new UserDAO(core)
    }

    /**
     * POST /tokens
     *
     * Create a new token.  Currently `reset-password` and 'email-confirmation'
     * tokens are the only types supported by this endpoint, since invitation
     * tokens are created on the backend.
     *
     * @param {Object} request  Standard Express request object.
     * @param {Object} request.body The parameters used to create the
     * token.
     * @param {string} request.body.type    The type of token we wish to
     * create: 'reset-password' or 'email-confirmation'.
     * @param {string} request.body.email   The email for which we are creating
     * the token.
     * @param {Object} response Standard Express response object.
     *
     * @returns {Promise}   Resolves to void.
     */
    async postToken(request, response) {
        /*************************************************************
         * Permissions Checking and Input Validation
         *
         * Permissions:
         * 1. Anyone who isn't logged in may create a 'reset-password' token.
         *    It's for getting back into an account: someone who's logged in
         *    changes their password with PATCH /user/:id.
         * 2. Anyone may create an 'email-confirmation' token, but someone
         *    who's logged in only for themselves.
         *
         * Validation:
         * 1. A User with request.body.email must exist.
         * 2. request.body.type must be 'reset-password' or 'email-confirmation'
         * 3. There can't have been too many requests for request.body.email.
         *
         * **********************************************************/

        const tokenParams  = request.body
        if ( tokenParams.email ) {
            tokenParams.email = tokenParams.email.toLowerCase().trim()
        }

        const typeErrors = validation.Token.validateType(tokenParams.type)
        if ( typeErrors.length > 0 ) {
            const logString = typeErrors.reduce((string, error) => `${string}\n${error.log}`, '')
            throw new ControllerError(400, 'invalid',
                `Invalid token request: ${ logString }`,
                `Your token request is invalid.`)
        }

        const emailErrors = validation.User.validateEmail(tokenParams.email)
        if ( emailErrors.length > 0 ) {
            const logString = emailErrors.reduce((string, error) => `${string}\n${error.log}`, '')
            throw new ControllerError(400, 'invalid',
                `Invalid token request: ${ logString }`,
                `Your token request is invalid.`)
        }

        // Permissions: 1. Only someone who isn't logged in may reset a password.
        if ( tokenParams.type === 'reset-password' && request.session.user ) {
            throw new ControllerError(400, 'logged-in',
                `User(${request.session.user.id}) attempted to request a password reset while logged in.`,
                `You are currently logged in.  To change your password, go to your account's security settings.`)
        }

        // Permissions: 2. Someone who's logged in may only confirm their own
        // email. Check before counting the request, so that they can't use up
        // anyone else's.
        if ( tokenParams.type === 'email-confirmation' && request.session.user && request.session.user.email !== tokenParams.email ) {
            throw new ControllerError(403, 'not-authorized',
                `User(${request.session.user.id}) attempting to require email confirmation for User(${tokenParams.email}).`,
                `You may only request an email confirmation for yourself.`)
        }

        // Validation: 3. There can't have been too many requests for the email.
        // Check before we look it up, so that the answer doesn't say whether it
        // has an account.
        if ( [ 'reset-password', 'email-confirmation' ].includes(tokenParams.type)
            && await this.emailService.recordRequest(tokenParams.email) !== true )
        {
            throw new ControllerError(429, 'too-many-emails',
                `Too many requests to send a '${tokenParams.type}' email to the same address.`,
                `Too many emails have been requested for that address.  If you're expecting one, check your spam folder.  Otherwise, please wait 15 minutes and try again.`)
        }

        // Validation: 2. request.body.type must be 'reset-password'
        if ( tokenParams.type == 'reset-password' ) {
            // Validation: 1. A User with request.body.email must exist.
            const userResults = await this.userDAO.selectUsers({ where: 'email=$1', params: [ tokenParams.email ], fields: 'all' })

            if ( userResults.list.length <= 0) {
                return response.status(200).json(null)
            }
            const user = userResults.dictionary[userResults.list[0]]

            const token = await this.tokenService.createToken({
                type: tokenParams.type,
                userId: user.id,
                creatorId: null
            })

            try {
                await this.emailService.sendPasswordReset(user, token)
            } catch (error) {
                if ( error instanceof ServiceError ) {
                    if ( error.type === 'invalid-email' ) {
                        throw new ControllerError(400, 'invalid-email',
                            `User(${user.id}) registered with an invalid email.  Reset email bounced.`,
                            `Reset email bounced.  You may have registered with an invalid email.  Please reach out to support: contact@communities.social`)
                    } else {
                        throw error
                    }
                } else {
                    throw error
                }
            }

            response.status(200).json(null)
        } else if (tokenParams.type == 'email-confirmation' ) {
            const currentUser = request.session.user

            const userResults = await this.userDAO.selectUsers({ where: 'email=$1', params: [ tokenParams.email ], fields: 'all' })

            if ( userResults.list.length <= 0) {
                return response.status(200).json(null)
            }
            const user = userResults.dictionary[userResults.list[0]]

            if ( currentUser && user.id !== currentUser.id ) {
                throw new ControllerError(403, 'not-authorized',
                    `User(${currentUser.id}) attempting to require email confirmation for User(${user.id}).`,
                    `You may only request an email confirmation for yourself.`)
            }

            if ( user.status === 'confirmed' ) {
                throw new ControllerError(403, 'not-authorized',
                    `User(${user.id}) attempting to send new email confirmation when they are confirmed.`,
                    `You are already confirmed! Try refreshing the page or closing and reopening your app.`)
            }

            if ( user.status !== 'unconfirmed' ) {
                throw new ControllerError(403, 'not-authorized',
                    `User(${user.id}) with status "${user.status}" attempting to send new email confirmation.`,
                    `You are not awaiting email confirmation.  You may not request a confirmation email.`)
            }

            const token = await this.tokenService.createToken({
                type: 'email-confirmation',
                userId: user.id
            })

            try {
                await this.emailService.sendEmailConfirmation(user, token)
            } catch (error) {
                if ( error instanceof ServiceError ) {
                    if ( error.type === 'invalid-email' ) {
                        throw new ControllerError(400, 'invalid-email',
                            `User(${user.id}) registered with an invalid email.  Confirmation email bounced.`,
                            `Confirmation email bounced.  You may have registered with an invalid or incorrect email.  Please reach out to support: contact@communities.social`)
                    } else {
                        throw error
                    }
                } else {
                    throw error
                }
            }
            response.status(200).json(null)
        } else {
            throw new ControllerError(400, 'invalid-token',
                `Attempt to create an invalid token type.`)
        }
    }

    async patchTokens(request, response) {
        /*************************************************************
         * Permissions Checking and Input Validation
         *
         * Permissions:
         * No permissions for this endpoint.  Anyone can hit it, the
         * permissions come from the token and its validation.
         *
         * Validation:
         * 1. :token must be included.
         * 2. request.body.type must be included
         * 3. Token(:token) must be exist
         * 4. Token(:token) must have type equal to request.body.type
         *
         * **********************************************************/
        const currentUser = request.session.user

        if ( request.body === null || request.body === undefined ) {
            throw new ControllerError(400, 'invalid',
                `Attempt to redeem a token with no request body.`,
                `Token must be provided in the request body.`)
        }

        // 1. :token must be included.
        if ( ! ('token' in request.body) || request.body.token === undefined || request.body.token === null ) {
            throw new ControllerError(400, 'no-token',
                `Attempt to redeem a token with no token!`,
                `You must provide a token in order to redeem it.`)
        }

        // 2. request.body.type must be included
        if ( ! ( 'type' in request.body) || request.body.type === undefined || request.body.type === null ) {
            throw new ControllerError(403, 'not-authorized',
                `User failed to specify a type when attempting to redeem a token.`,
                `You must specify a token type when attempting to redeem a token.`)
        }

        // If they are trying to confirm their email, and they have already
        // done so, just report success.
        if ( request.body.type === 'email-confirmation' && currentUser && currentUser?.status === 'confirmed' ) {
            const session = await this.authenticationService.getSessionForUserId(currentUser.id)

            response.status(200).json({
                session: session
            })
            return
        }

        const tokenErrors = validation.Token.validateToken(request.body.token)
        if ( tokenErrors.length > 0 ) {
            const logString = tokenErrors.reduce((string, error) => `${string}\n${error.log}`, '')
            throw new ControllerError(403, 'not-authorized',
                `Invalid token: ${ logString }`,
                `Your token is invalid. Please request a new one and try again.`)
        }

        const typeErrors = validation.Token.validateType(request.body.type)
        if ( typeErrors.length > 0 ) {
            const logString = typeErrors.reduce((string, error) => `${string}\n${error.log}`, '')
            throw new ControllerError(403, 'not-authorized',
                `Invalid token: ${ logString }`,
                `Your token is invalid. Please request a new one and try again.`)
        }

        let token = null
        try {
            // TokenDAO::validateToken() checks both of the following:
            // 3. Token(:token) must be exist
            // 4. Token(:token) must have type equal to request.body.type
            token = await this.tokenService.validateToken(request.body.token, [ request.body.type ])
        } catch (error) {
            if ( error instanceof ServiceError ) {
                throw new ControllerError(403, 'not-authorized',
                    error.message,
                    `Your token is invalid. Please request a new one and try again.`)
            } else if ( error instanceof DAOError ) {
                throw new ControllerError(403, 'not-authorized',
                    error.message,
                    `Your token is invalid. Please request a new one and try again.`)
            } else {
                throw error
            }
        }

        if ( token === null ) {
            throw new ControllerError(403, 'not-authorized',
                `Invalid token not found.`,
                `Your token is invalid. Please request a new one and try again.`)
        }

        if ( currentUser && token.userId !== currentUser.id ) {
            throw new ControllerError(403, 'not-authorized',
                `User(${currentUser.id}) currently logged in when attempting to validate a token.`,
                `Your token is invalid.  Please request a new one and try again.`)
        }

        // For the email-confirmation flow, we do log the user in.
        if ( token.type == 'email-confirmation' ) {
            // Mark their user record as confirmed.

            const userUpdate = {
                id: token.userId,
                status: 'confirmed'
            }
            await this.userDAO.updateUser(userUpdate)
            // TODO better to hang on to it and mark it as used?
            await this.tokenDAO.deleteToken(token)

            // If they have a session already, then refresh it.  Otherwise, just return success.
            if ( currentUser ) {
                const session = await this.authenticationService.getSessionForUserId(token.userId)

                // Log the user in.
                request.session.user = session.user
                request.session.file = session.file

                response.status(200).json({
                    session: session
                })
            } else {
                response.status(200).json({
                    userId: token.userId
                })
            }
        }

        // For reset-password, we don't log the user in when we validate the
        // token because those flows have multiple steps. The user will be
        // logged in at a later step.
        else if ( token.type == 'reset-password' ) {
            response.status(200).json({
                userId: token.userId
            })
        }

        else if ( token.type == 'invitation' ) {
            await this.sessionService.regenerateSession(request)

            // The whole invitation flow assumes the user is authenticated.  We
            // can't remove that authentication with out totally rewiring the
            // invitation flow.  They're going to be setting their password and
            // everything in this case anyway (they don't have one yet).  So
            // the risk is really that someone could register with someone
            // else's email address.
            //
            // It's pretty small in this case, but we should really rewrite the
            // invitation flow to remove that risk.  That's a future TODO though.
            const session = await this.authenticationService.getSessionForUserId(token.userId)

            // Log the user in.
            request.session.user = session.user
            request.session.file = session.file

            response.status(200).json({
                session: session
            })
        } else {
            throw new ControllerError(403, 'not-authorized',
                `Invalid token state!`,
                `Your token is not valid. Please request a new one and try again.`
            )

        }
    }
}
