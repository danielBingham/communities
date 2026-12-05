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
    UserDAO,

    ContributionService,
    PermissionService,

    ServiceError
} = require('@communities/backend')
const { schema } = require('@communities/shared')

const ControllerError = require('../errors/ControllerError')

/**
 * A user's monthly contributions: their Stripe subscriptions, found through
 * the Stripe Customers linked to them (see ContributionService).
 *
 * Every route is under `/user/:userId`, and only that user may use it.
 * Contributions aren't stored by us: each request reads them from Stripe.
 */
module.exports = class ContributionController {

    constructor(core) {
        this.core = core

        this.userDAO = new UserDAO(core)

        this.contributionService = new ContributionService(core)
        this.permissionService = new PermissionService(core)

        this.contributionSchema = new schema.ContributionSchema()
    }

    /**
     * Run the checks shared by every Contribution endpoint: the feature is
     * enabled, the user is authenticated, the route's `userId` is valid, and
     * the user may perform `action` on that user's Contributions.
     *
     * Asking for anyone else's Contributions is reported as not found.
     *
     * @param {Object} request The request.
     * @param {string} action The PermissionService action being performed.
     *
     * @return {Promise<Object>} The `currentUser`, and `user`: the same user
     * read fresh from the database with their `status` and `email`, which
     * linking by email needs.
     */
    async ensureContext(request, action) {
        if ( ! this.core.features.has(ContributionService.FEATURE) ) {
            throw new ControllerError(503, 'unsupported',
                `Contributions are not currently supported.`,
                `Contributions are not currently supported.`)
        }

        const currentUser = request.session.user

        if ( ! currentUser ) {
            throw new ControllerError(401, 'not-authenticated',
                `User must be authenticated to manage contributions.`,
                `You must be authenticated to manage your contributions.`)
        }

        // Clean and validate the route parameters before we use them.
        const userId = this.contributionSchema.properties.userId.clean(request.params.userId)
        const parameterErrors = this.contributionSchema.properties.userId.validate(userId)
        if ( request.params.id !== undefined ) {
            const id = this.contributionSchema.properties.id.clean(request.params.id)
            parameterErrors.push(...this.contributionSchema.properties.id.validate(id))
        }

        if ( parameterErrors.length > 0 ) {
            const errorString = parameterErrors.reduce((string, error) => `${string}\n${error.message}`, '')
            const logString = parameterErrors.reduce((string, error) => `${string}\n${error.log}`, '')
            throw new ControllerError(400, 'invalid',
                `User(${currentUser.id}) used invalid route parameters for a Contribution: ${logString}`,
                errorString)
        }

        const canPerform = await this.permissionService.can(currentUser, action, 'Contribution', { userId: userId })
        if ( canPerform !== true ) {
            throw new ControllerError(404, 'not-found',
                `User(${currentUser.id}) attempting to ${action} User(${userId})'s Contributions without permission.`,
                `Those contributions either don't exist or you don't have permission to see them.`)
        }

        const user = await this.userDAO.getUserById(currentUser.id, [ 'status', 'email' ])
        if ( user === null ) {
            throw new ControllerError(401, 'not-authenticated',
                `User(${currentUser.id}) has a session, but no longer exists.`,
                `You must be authenticated to manage your contributions.`)
        }

        return { currentUser, user }
    }

    /**
     * Turn an error from ContributionService, or from Stripe through it, into
     * a ControllerError with a status and a message we can show.
     *
     * @param {Error} error The error.
     * @param {Object} currentUser The user making the request.
     * @param {string} doing What they were doing, for the log: "cancel
     * Contribution(sub_…)".
     *
     * @return {Error} A ControllerError, or `error` itself when it's
     * unexpected (which the error middleware answers with a 500).
     */
    toControllerError(error, currentUser, doing) {
        if ( error instanceof ControllerError ) {
            return error
        }

        if ( error instanceof ServiceError ) {
            if ( error.type === 'not-found' ) {
                return new ControllerError(404, 'not-found',
                    `User(${currentUser.id}) attempting to ${doing}: ${error.message}`,
                    `That contribution either doesn't exist or you don't have permission to see it.`)
            } else if ( error.type === 'invalid-checkout-session' ) {
                return new ControllerError(400, 'invalid-checkout-session',
                    `User(${currentUser.id}) attempting to ${doing}: ${error.message}`,
                    `That checkout didn't start a monthly contribution.`)
            } else if ( error.type === 'already-linked' ) {
                return new ControllerError(409, 'already-linked',
                    `User(${currentUser.id}) attempting to ${doing}: ${error.message}`,
                    `That contribution belongs to another account.`)
            } else if ( error.type === 'stripe-not-configured' ) {
                return new ControllerError(503, 'stripe-unavailable',
                    `User(${currentUser.id}) attempting to ${doing}: ${error.message}`,
                    `We can't reach our payment processor right now.  Please try again later.`)
            }

            return error
        }

        // The Stripe SDK's errors all have a `type` starting with 'Stripe'.
        if ( typeof error?.type === 'string' && error.type.startsWith('Stripe') ) {
            const details = `${error.type}${error.code ? `(${error.code})` : ''}: ${error.message} [Stripe request: ${error.requestId ?? 'none'}]`

            if ( error.type === 'StripeInvalidRequestError' && error.code === 'resource_missing' ) {
                return new ControllerError(404, 'not-found',
                    `User(${currentUser.id}) attempting to ${doing}: ${details}`,
                    `That contribution either doesn't exist or you don't have permission to see it.`)
            }

            // Our key, or Stripe itself, isn't working.  Nothing the user
            // can do but try again later.
            if ( [ 'StripeAuthenticationError', 'StripePermissionError', 'StripeAPIError',
                'StripeConnectionError', 'StripeRateLimitError' ].includes(error.type) )
            {
                return new ControllerError(503, 'stripe-unavailable',
                    `User(${currentUser.id}) attempting to ${doing}: ${details}`,
                    `We can't reach our payment processor right now.  Please try again later.`)
            }

            // Anything else is a request Stripe wouldn't accept: our bug, or
            // a Stripe setting (such as the portal configuration) that's
            // wrong.
            return new ControllerError(500, 'stripe-error',
                `User(${currentUser.id}) attempting to ${doing}: ${details}`,
                `Something went wrong talking to our payment processor.  Please report this as a bug.`)
        }

        return error
    }

    /**
     * Build the response for a list of Contributions.
     *
     * @param {Object[]} contributions The Contributions.
     *
     * @return {Object} `{ dictionary, list, meta, relations }`.
     */
    getListResponse(contributions) {
        const dictionary = {}
        for (const contribution of contributions) {
            dictionary[contribution.id] = contribution
        }

        return {
            dictionary: dictionary,
            list: contributions.map((contribution) => contribution.id),
            meta: {
                count: contributions.length,
                page: 1,
                pageSize: contributions.length,
                numberOfPages: 1
            },
            relations: {}
        }
    }

    /**
     * GET /user/:userId/contributions
     *
     * Get the user's current contributions, first linking any Stripe
     * Customers that match their email.
     */
    async getContributions(request, response) {
        const { currentUser, user } = await this.ensureContext(request, PermissionService.ACTIONS.QUERY)

        let contributions = []
        try {
            contributions = await this.contributionService.getCurrentContributions(user)
        } catch (error) {
            throw this.toControllerError(error, currentUser, 'get their Contributions')
        }

        return response.status(200).json(this.getListResponse(contributions))
    }

    /**
     * POST /user/:userId/contribution_links
     *
     * Link the Stripe Customer from a Payment Link checkout the user just
     * completed, then respond with their current contributions.
     *
     * Body: `{ checkoutSessionId: 'cs_…' }`, from the `checkout_session_id`
     * Stripe added to the URL it redirected them back to.
     */
    async postContributionLinks(request, response) {
        const { currentUser, user } = await this.ensureContext(request, PermissionService.ACTIONS.CREATE)

        const body = this.contributionSchema.clean(request.body) ?? {}
        const link = { checkoutSessionId: body.checkoutSessionId }

        const validationErrors = this.contributionSchema.validate(link).all
        if ( validationErrors.length > 0 ) {
            const errorString = validationErrors.reduce((string, error) => `${string}\n${error.message}`, '')
            const logString = validationErrors.reduce((string, error) => `${string}\n${error.log}`, '')
            throw new ControllerError(400, 'invalid',
                `User(${currentUser.id}) submitted an invalid Contribution link: ${logString}`,
                errorString)
        }

        let contributions = []
        try {
            await this.contributionService.linkCheckoutSession(user, link.checkoutSessionId)
            contributions = await this.contributionService.getCurrentContributions(user)
        } catch (error) {
            throw this.toControllerError(error, currentUser, `link Checkout Session(${link.checkoutSessionId})`)
        }

        return response.status(200).json(this.getListResponse(contributions))
    }

    /**
     * DELETE /user/:userId/contribution/:id
     *
     * Cancel one of the user's contributions, immediately: no refund, and no
     * further charges.
     */
    async deleteContribution(request, response) {
        const { currentUser, user } = await this.ensureContext(request, PermissionService.ACTIONS.DELETE)

        const subscriptionId = this.contributionSchema.properties.id.clean(request.params.id)

        let contribution = null
        try {
            contribution = await this.contributionService.cancelContribution(user, subscriptionId)
        } catch (error) {
            throw this.toControllerError(error, currentUser, `cancel Contribution(${subscriptionId})`)
        }

        return response.status(200).json({
            entity: contribution,
            relations: {}
        })
    }

    /**
     * POST /user/:userId/contribution/:id/portal_sessions
     *
     * Start a Stripe Customer Portal session that goes straight to changing
     * the amount of one of the user's contributions, and returns to the
     * contribution page when they're done.
     *
     * Responds with `{ url }`.  The URL is short-lived, so the client should
     * send the user there straight away.
     */
    async postContributionPortalSessions(request, response) {
        const { currentUser, user } = await this.ensureContext(request, PermissionService.ACTIONS.UPDATE)

        const subscriptionId = this.contributionSchema.properties.id.clean(request.params.id)

        let url = null
        try {
            url = await this.contributionService.createChangeAmountSession(user, subscriptionId)
        } catch (error) {
            throw this.toControllerError(error, currentUser, `change the amount of Contribution(${subscriptionId})`)
        }

        return response.status(200).json({
            url: url
        })
    }
}
