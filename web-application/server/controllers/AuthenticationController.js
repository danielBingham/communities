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
    Limiter,
    MultifactorAuthenticationService,
    SessionService,
    TokenService,

    UserDAO,

    ServiceError
} = require('@communities/backend')

const ControllerError = require('../errors/ControllerError')

const { isTest } = require('../testBrowser')

const MINUTE = 60 * 1000

// How many failed logins there can be from an address in a minute, before we
// refuse any more, right or wrong. It's for someone who's trying a few
// passwords on a lot of accounts, which an account's own limit can't see (see
// AuthenticationService). It only counts failures, so that any number of people
// at one address can log in.
const MAX_FAILED_LOGINS = 15

// The AuthenticationService errors that are a failed login. They all get the
// same answer, so that it doesn't say which emails have accounts.
const FAILED_LOGIN_TYPES = [ 'no-user', 'multiple-users', 'no-user-password', 'banned', 'authentication-failed' ]

/**
 * Controller for the authentication resource.
 *
 * The authentication resource represents the user's authentication state,
 * whether they are logged in or not.
 */
module.exports = class AuthenticationController {

    constructor(core) {
        this.core = core

        this.database = core.database
        this.logger = core.logger
        this.config = core.config

        this.auth = new AuthenticationService(core)
        this.emailService = new EmailService(core)
        this.multifactorAuthentication = new MultifactorAuthenticationService(core)
        this.tokenService = new TokenService(core)
        this.sessionService = new SessionService(core)

        this.userDAO = new UserDAO(core)

        this.limiter = new Limiter(core)
    }


    /**
     * GET /authentication
     *
     * Check the session and get the user (or null) and their settings.
     *
     * @param {Object} request  Standard Express request object.
     * @param {Object} response Standard Express response object.
     *
     * @returns {Promise}   Resolves to void.
     */
    async getAuthentication(request, response) {
        /*************************************************************
         * Permissions Checking and Input Validation
         *
         * Any user may call this endpoint.  It simply checks the session and
         * returns what it finds.
         *
         * **********************************************************/

        if ('user' in request.session
            && request.session.user !== null
            && request.session.user !== undefined
        ) {

            try {
                const session = await this.auth.getSessionForUserId(request.session.user.id)

                if ( session.user && session.user.status === 'banned' ) {
                    // If they are banned, destroy the session.
                    await this.sessionService.destroySession(request)
                    response.status(200).json({
                        session: null
                    })
                    return
                }

                request.session.user = session.user
                request.session.file = session.file

                response.status(200).json({
                    session:  session
                })
            } catch (error) {
                if ( error instanceof ServiceError && error.type == 'no-user' ) {
                    await this.sessionService.destroySession(request)
                    response.status(200).json({
                        session: null
                    })
                } else {
                    throw error
                }
            }
        } else if ( 'pendingUserId' in request.session
            && request.session.pendingUserId !== null
            && request.session.pendingUserId !== undefined
        ) {
            response.status(200).json({
                session: {
                    pendingUserId: request.session.pendingUserId
                }
            })
        } else {
            response.status(200).json({
                session: null
            })
        }
    }

    /**
     * POST /authentication
     *
     * Used to authenticate a user using the credentials provided in the
     * request body, and logs them into the application, storing their user
     * object in the session.
     *
     * @param {Object} request  Standard Express request object.
     * @param {Object} request.body The user's authentication credentials.
     * @param {string} request.body.email   The user's email.
     * @param {string} request.body.password    The user's password.
     * @param {Object} response Standard Express response object.
     *
     * @returns {Promise}   Resolves to void.
     */
    async postAuthentication(request, response) {
        const credentials = request.body

        /************************************************************
         *  This is the authentication endpoint, so anyone who isn't already
         *  logged in may call it.  Authentication checks happen in
         *  AuthenticationService::authenticateUser()
         ************************************************************/

        // Refuse before we check the password, or someone could use an account
        // of their own to guess other people's. They'd be counted by who they
        // are and not by their address (see middleware/rateLimit.js).
        if ( request.session.user ) {
            throw new ControllerError(400, 'logged-in',
                `User(${request.session.user.id}) attempted to log in while logged in.`,
                `You are already logged in.  Please log out first.`)
        }

        // Nobody at this address can log in once there have been too many failures
        // from it. We ask again after checking the password, before we say what
        // came of it: others may have failed since, and someone who tries a lot of
        // passwords at once shouldn't find out about any more of them.
        //
        // We don't count a login before we've checked it, as an account's limit
        // does. People logging in together would count as failures while they were
        // being checked, and refuse each other.
        const isCounted = ! isTest(this.core, request)
        const failuresKey = `web-application:limit:failed-logins:${request.ip}`
        const assertAddressCanLogIn = async () => {
            if ( isCounted && await this.limiter.isReached(failuresKey, MAX_FAILED_LOGINS, MINUTE) ) {
                throw this.createTooManyFailedLoginsError(request)
            }
        }
        await assertAddressCanLogIn()

        try {
            let userId = null
            if ( 'email' in credentials) {
                credentials.email = credentials.email.trim().toLowerCase()
                userId = await this.auth.authenticateUser(credentials)
                await assertAddressCanLogIn()
            } else if ( 'token' in credentials) {
                const token = await this.tokenService.validateToken(credentials.token, [ 'invitation'])
                userId = token.userId
            }

            if ( ! userId ) {
                throw new ControllerError(403, 'authentication-failed',
                    `No user found with either email or token.`,
                    `Authentication failed.`)

            }

            const session = await this.auth.getSessionForUserId(userId)
            if ( session.user.authenticationMultifactorState === 'enabled' ) {
                request.session.pendingUserId = session.user.id

                response.status(200).json({
                    session: {
                        pendingUserId: session.user.id
                    }
                })
            } else {
                await this.sessionService.regenerateSession(request)
                request.session.user = session.user
                request.session.file = session.file
                response.status(200).json({
                    session: session
                })
            }

        } catch (error ) {
            request.logger.warn(error)
            if ( error instanceof ServiceError ) {
                if ( FAILED_LOGIN_TYPES.includes(error.type) ) {
                    if ( isCounted && await this.limiter.take(failuresKey, MAX_FAILED_LOGINS, MINUTE) === null ) {
                        throw this.createTooManyFailedLoginsError(request)
                    }
                    throw new ControllerError(403, 'authentication-failed', error.message, `Authentication failed.`)
                } else if ( error.type == 'no-credential-password' ) {
                    throw new ControllerError(400, 'password-required', error.message, `You must include your password to authenticate.`)
                } else if ( error.type == 'authentication-timeout' ) {
                    throw new ControllerError(429, 'authentication-timeout', error.message, `Too many failed attempts.  Please wait 15 minutes and try again.`)
                } else {
                    throw error
                }
            } else {
                throw error
            }
        }
    }

    async patchAuthentication(request, response) {
        const currentUser = request.session.user

        if ( currentUser ) {
            if ( ! ( 'token' in request.body ) ) {
                throw new ControllerError(400, 'invalid',
                    `User attempting to verify authentication without a token.`,
                    `You must include a TOPT token to verify your authentication.`)
            }

            const token = request.body.token

            if ( currentUser.authenticationMultifactorState !== 'pending' ) {
                throw new ControllerError(403, 'not-authorized',
                    `Logged in User(${currentUser.id}) attempting to verify authentication.`,
                    `You are already logged in!`)
            }


            const verified = await this.multifactorAuthentication.verify(currentUser.id, token)

            if ( verified !== true ) {
                throw new ControllerError(404, 'not-found',
                    `User(${currentUser.id}) failed to validate their multifactor authentication.`,
                    `Authentication failed.`)
            }

            const codes = await this.multifactorAuthentication.generateRecoveryCodes(currentUser.id)

            const userPatch = {
                id: currentUser.id,
                authenticationMultifactorState: 'enabled'
            }
            await this.userDAO.updateUser(userPatch)

            await this.sessionService.regenerateSession(request)

            const session = await this.auth.getSessionForUserId(currentUser.id)

            request.session.user = session.user
            request.session.file = session.file

            await this.emailService.sendMFAAlert(session.user, 'enabled')

            response.status(200).json({
                session: session,
                codes: codes
            })

            return
        } else {

            const pendingUserId = request.session.pendingUserId

            if ( ! pendingUserId ) {
                throw new ControllerError(401, 'not-authenticated',
                    `Attempt to validate authentication without pending authentication.`,
                    `You haven't logged in yet.  Log in before submitting an auth token.`)
            }

            if ( ! ( 'token' in request.body ) && ! ( 'recoveryCode' in request.body ) ) {
                throw new ControllerError(400, 'invalid',
                    `User attempting to verify authentication without a token or recovery code.`,
                    `You must include an TOPT token or recovery code to verify your authentication.`)
            }


            // If they provided a TOPT token, then use that to verify them.
            if ( 'token' in request.body ) {
                const token = request.body.token
                if ( token === null || token === undefined || ! ( typeof token === 'string' ) || token.length < 6 || token.length > 6 ) {
                    throw new ControllerError(400, 'invalid',
                        `User attempting to verify authentication with an invalid token.`,
                        `You must include an TOPT token to verify your authentication.`)
                }

                // Count the attempt before we check it, if they can make one.
                const wait = await this.multifactorAuthentication.recordAttempt(pendingUserId)
                if ( wait !== null ) {
                    throw this.createTooManyAttemptsError(pendingUserId, wait)
                }

                const verified = await this.multifactorAuthentication.verify(pendingUserId, token)
                if ( verified !== true ) {
                    await this.multifactorAuthentication.recordWrongCode(pendingUserId)

                    throw new ControllerError(404, 'not-found',
                        `User(${pendingUserId}) failed to validate their multifactor authentication.`,
                        `Authentication failed.`)
                } else {
                    await this.multifactorAuthentication.clearAttempts(pendingUserId)
                }

                await this.sessionService.regenerateSession(request)
                const session = await this.auth.getSessionForUserId(pendingUserId)

                request.session.user = session.user
                request.session.file = session.file

                response.status(200).json({
                    session: session
                })
                return
            } else if ( 'recoveryCode' in request.body ) {
                const code = request.body.recoveryCode
                if ( code === undefined || code === null || ! ( typeof code === 'string' ) ) {
                    throw new ControllerError(400, 'invalid',
                        `User attempting to verify authentication with an invalid recovery code.`,
                        `You must include a valid recovery code to verify your authentication.`)
                }

                // Count the attempt before we check it, if they can make one.
                const wait = await this.multifactorAuthentication.recordAttempt(pendingUserId)
                if ( wait !== null ) {
                    throw this.createTooManyAttemptsError(pendingUserId, wait)
                }

                const verified = await this.multifactorAuthentication.verifyRecoveryCode(pendingUserId, code)

                if ( verified !== true ) {
                    await this.multifactorAuthentication.recordWrongCode(pendingUserId)

                    throw new ControllerError(404, 'not-found',
                        `User(${pendingUserId}) failed to validate their recovery code.`,
                        `Authentication failed.`)
                } else {
                    await this.multifactorAuthentication.clearAttempts(pendingUserId)
                }

                await this.sessionService.regenerateSession(request)
                const session = await this.auth.getSessionForUserId(pendingUserId)

                request.session.user = session.user
                request.session.file = session.file

                await this.emailService.sendRecoveryCodeUsageAlert(session.user)

                response.status(200).json({
                    session: session
                })

                return
            }

            throw new ControllerError(400, 'invalid',
                `User attempting to verify authentication without a token or recovery code.`,
                `You must include an TOPT token or recovery code to verify your authentication.`)
        }
    }

    /**
     * Make the error for someone logging in from an address that's had too many
     * failed logins.
     *
     * @param {Request} request
     *
     * @returns {ControllerError}
     */
    createTooManyFailedLoginsError(request) {
        return new ControllerError(429, 'too-many-failed-logins',
            `IP(${request.ip}) has had ${MAX_FAILED_LOGINS} failed logins in the last minute.`,
            `There have been too many failed logins from your network.  Please wait one minute and try again.`)
    }

    /**
     * Make the error for someone who has entered too many codes or recovery
     * codes to have another checked yet.
     *
     * @param {uuid} userId
     * @param {string} wait How long they have to wait, from recordAttempt().
     *
     * @returns {ControllerError}
     */
    createTooManyAttemptsError(userId, wait) {
        return new ControllerError(429, 'too-many-attempts',
            `User(${userId}) has made too many MFA attempts, and has to wait ${wait}.`,
            `Too many attempts.  Please wait ${wait} and try again.`)
    }

    /**
     * DELETE /authentication
     *
     * Destroy the session and logout the user.
     *
     * @param {Object} request  Standard Express request object.
     * @param {Object} response Standard Express response object.
     *
     * @returns {Promise<void>}
     */
    async deleteAuthentication(request, response) {
        /**********************************************************************
         * This endpoint simply destroys the session, logging out the user.
         * Anyone may call it.
         **********************************************************************/

        await this.sessionService.resetSession(request)
        response.status(200).json(null)
    }
}

