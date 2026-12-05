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

const StripeCustomerDAO = require('../daos/StripeCustomerDAO')

const StripeService = require('./StripeService')

const ServiceError = require('../errors/ServiceError')

/**
 * Users' monthly contributions: Stripe subscriptions started through our
 * Payment Links.
 *
 * Stripe owns the contributions. We link users to their Stripe Customers in
 * `stripe_customers` (Payment Links create a new Customer for every checkout,
 * so a user can have several), and read their subscriptions from Stripe
 * whenever we need them. Each link also keeps the Customer's current monthly
 * amount, refreshed whenever we read or change its subscriptions, so
 * contributions can be totaled from the database.
 *
 * Users are linked to Customers two ways:
 *
 * - **At checkout:** the Payment Links carry the user's id in
 *   `client_reference_id`, and redirect back to us with the Checkout
 *   Session's id. See linkCheckoutSession().
 * - **By email:** Customers whose email matches a confirmed user's email.
 *   This finds contributions made before checkout linking existed. See
 *   linkByEmail().
 *
 * A Contribution, as the API returns it:
 *
 *  {
 *      id: 'sub_…',
 *      userId: '<uuid>',
 *      status: 'active' | 'trialing' | 'past_due' | 'unpaid' | 'canceled',
 *      amount: 10,                         // dollars per month
 *      currency: 'usd',
 *      nextPaymentDate: '<ISO 8601>' | null,
 *      startedDate: '<ISO 8601>' | null,
 *      canceledDate: '<ISO 8601>' | null
 *  }
 *
 * Only use this behind `feat-627-v1-contribution-page`: the table it uses
 * only exists once that flag's migration has run.
 */
module.exports = class ContributionService {

    static FEATURE = 'feat-627-v1-contribution-page'

    /**
     * The subscription statuses we show as a user's current contribution.
     * `past_due` and `unpaid` have a failed payment, but are still the
     * user's contribution until they fix it or cancel.
     */
    static CURRENT_STATUSES = [ 'active', 'trialing', 'past_due', 'unpaid' ]

    /**
     * Statuses that can't be cancelled, because the subscription has
     * already ended.
     */
    static ENDED_STATUSES = [ 'canceled', 'incomplete_expired' ]

    constructor(core) {
        this.core = core

        this.stripeCustomerDAO = new StripeCustomerDAO(core)

        this.stripeService = new StripeService(core)
    }

    /**
     * Normalize an email for comparison: trimmed and lowercased, the way we
     * store users' emails.
     *
     * @param {*} email The email.
     *
     * @return {string|null} The normalized email, or null if it isn't a
     * non-empty string.
     */
    static normalizeEmail(email) {
        if ( typeof email !== 'string' ) {
            return null
        }

        const normalized = email.trim().toLowerCase()
        return normalized === '' ? null : normalized
    }

    /**
     * Get the id of an object that Stripe may return either as an id or,
     * when expanded, as the object itself.
     *
     * @param {string|Object|null} value The id or the object.
     *
     * @return {string|null} The id.
     */
    static getStripeId(value) {
        if ( typeof value === 'string' ) {
            return value
        }

        return value?.id ?? null
    }

    /**
     * @param {Object} subscription A Stripe subscription.
     *
     * @return {boolean} Whether it's one we show as a current contribution.
     */
    static isCurrent(subscription) {
        return ContributionService.CURRENT_STATUSES.includes(subscription.status)
    }

    /**
     * Work out how much a subscription charges per month, in cents.
     *
     * Our Payment Links are all monthly, but this converts other intervals
     * to their monthly equivalent too, so an odd subscription doesn't throw
     * off the totals.
     *
     * @param {Object} subscription A Stripe subscription.
     *
     * @return {number} Cents per month, rounded to the nearest cent.
     */
    static getMonthlyAmount(subscription) {
        const monthsPerInterval = {
            day: 12 / 365,
            week: 12 / 52,
            month: 1,
            year: 12
        }

        let total = 0
        for (const item of subscription.items?.data ?? []) {
            const price = item.price
            if ( ! price?.recurring || typeof price.unit_amount !== 'number' ) {
                continue
            }

            const months = monthsPerInterval[price.recurring.interval]
            if ( months === undefined ) {
                continue
            }

            const quantity = item.quantity ?? 1
            const intervalCount = price.recurring.interval_count ?? 1

            total += (price.unit_amount * quantity) / (months * intervalCount)
        }

        return Math.round(total)
    }

    /**
     * Convert a Unix timestamp from Stripe to an ISO 8601 string.
     *
     * @param {number|null|undefined} timestamp Seconds since the epoch.
     *
     * @return {string|null} The ISO 8601 string, or null.
     */
    static toISODate(timestamp) {
        if ( typeof timestamp !== 'number' ) {
            return null
        }

        return new Date(timestamp * 1000).toISOString()
    }

    /**
     * Turn a Stripe subscription into a Contribution, keeping only the
     * fields the client needs.
     *
     * @param {Object} subscription A Stripe subscription.
     * @param {string} userId The id of the user it belongs to.
     *
     * @return {Object} The Contribution.
     */
    static toContribution(subscription, userId) {
        const firstItem = subscription.items?.data?.[0]
        const isEnded = ContributionService.ENDED_STATUSES.includes(subscription.status)

        return {
            id: subscription.id,
            userId: userId,
            status: subscription.status,
            amount: ContributionService.getMonthlyAmount(subscription) / 100,
            currency: subscription.currency ?? firstItem?.price?.currency ?? 'usd',
            // Since the Basil API version, the billing period is on the items.
            nextPaymentDate: isEnded ? null : ContributionService.toISODate(firstItem?.current_period_end),
            startedDate: ContributionService.toISODate(subscription.start_date),
            canceledDate: ContributionService.toISODate(subscription.canceled_at)
        }
    }

    /**
     * Link a Stripe Customer to a user, unless it's already linked to someone
     * else.
     *
     * @param {Object} user The user.
     * @param {string} stripeCustomerId The Stripe Customer's id.
     * @param {string} linkedBy 'checkout-session' or 'email'.
     *
     * @return {Promise<boolean>} True if the Customer is now linked to the
     * user (newly, or already), false if it belongs to someone else.
     */
    async linkCustomer(user, stripeCustomerId, linkedBy) {
        const link = await this.stripeCustomerDAO.linkStripeCustomer({
            stripeCustomerId: stripeCustomerId,
            userId: user.id,
            linkedBy: linkedBy
        })

        if ( link === null || link.userId !== user.id ) {
            this.core.logger.warn(`Stripe Customer(${stripeCustomerId}) is already linked to another user, so it wasn't linked to User(${user.id}).`)
            return false
        }

        return true
    }

    /**
     * Link the Stripe Customers whose email matches the user's.
     *
     * Only for users with a confirmed email. Changing your email makes you
     * unconfirmed until you confirm the new one, so nobody can change their
     * email to someone else's and claim (or cancel) their contributions.
     *
     * Stripe's email filter is exact and case-sensitive. Users' emails are
     * stored lowercased, and the Payment Links are prefilled with them, so we
     * look up the lowercased email and check each match again ourselves.
     *
     * @param {Object} user The user, with `status` and `email`.
     *
     * @return {Promise<number>} How many matching Customers are linked to the
     * user.
     */
    async linkByEmail(user) {
        if ( user.status !== 'confirmed' ) {
            return 0
        }

        const email = ContributionService.normalizeEmail(user.email)
        if ( email === null ) {
            return 0
        }

        const customers = await this.stripeService.listCustomersByEmail(email)

        let linked = 0
        for (const customer of customers) {
            if ( customer.deleted === true || ContributionService.normalizeEmail(customer.email) !== email ) {
                continue
            }

            if ( await this.linkCustomer(user, customer.id, 'email') ) {
                linked += 1
            }
        }

        return linked
    }

    /**
     * Link the Stripe Customer from a completed Payment Link checkout to the
     * user who started it.
     *
     * The Payment Links carry the user's id in `client_reference_id`, so the
     * Checkout Session says which user started it, whatever email they typed
     * at checkout.
     *
     * @param {Object} user The current user.
     * @param {string} checkoutSessionId The Checkout Session's id (`cs_…`).
     *
     * @return {Promise<void>}
     *
     * @throws {ServiceError} 'not-found' when the session wasn't started by
     * this user; 'invalid-checkout-session' when it isn't a completed
     * subscription checkout; 'already-linked' when its Customer belongs to
     * another user.
     */
    async linkCheckoutSession(user, checkoutSessionId) {
        let session = null
        try {
            session = await this.stripeService.retrieveCheckoutSession(checkoutSessionId)
        } catch (error) {
            if ( error.type === 'StripeInvalidRequestError' && error.code === 'resource_missing' ) {
                throw new ServiceError('not-found',
                    `Checkout Session(${checkoutSessionId}) doesn't exist.`)
            }
            throw error
        }

        // Someone else's checkout is reported as not found, the same as one
        // that doesn't exist.
        if ( session.client_reference_id !== user.id ) {
            throw new ServiceError('not-found',
                `Checkout Session(${checkoutSessionId}) wasn't started by User(${user.id}).`)
        }

        if ( session.mode !== 'subscription' ) {
            throw new ServiceError('invalid-checkout-session',
                `Checkout Session(${checkoutSessionId}) is a '${session.mode}' checkout, not a subscription.`)
        }

        if ( session.status !== 'complete' ) {
            throw new ServiceError('invalid-checkout-session',
                `Checkout Session(${checkoutSessionId}) is '${session.status}', not complete.`)
        }

        const stripeCustomerId = ContributionService.getStripeId(session.customer)
        if ( stripeCustomerId === null ) {
            throw new ServiceError('invalid-checkout-session',
                `Checkout Session(${checkoutSessionId}) has no Customer.`)
        }

        const linked = await this.linkCustomer(user, stripeCustomerId, 'checkout-session')
        if ( ! linked ) {
            throw new ServiceError('already-linked',
                `Checkout Session(${checkoutSessionId})'s Customer(${stripeCustomerId}) is linked to another user.`)
        }
    }

    /**
     * Read a linked Customer's subscriptions from Stripe, and update its
     * stored monthly amount if it has changed.
     *
     * @param {Object} stripeCustomer The StripeCustomer link.
     *
     * @return {Promise<Object[]>} The Customer's current subscriptions.
     */
    async refreshStripeCustomer(stripeCustomer) {
        const subscriptions = await this.stripeService.listSubscriptions(stripeCustomer.stripeCustomerId)
        const current = subscriptions.filter((subscription) => ContributionService.isCurrent(subscription))

        const amount = current.reduce((total, subscription) => total + ContributionService.getMonthlyAmount(subscription), 0)
        if ( amount !== stripeCustomer.amount ) {
            await this.stripeCustomerDAO.updateStripeCustomer({
                stripeCustomerId: stripeCustomer.stripeCustomerId,
                amount: amount
            })
        }

        return current
    }

    /**
     * Get the user's current contributions, linking any new Customers with
     * their email first.
     *
     * @param {Object} user The user, with `id`, `status` and `email`.
     *
     * @return {Promise<Object[]>} Their current Contributions, oldest first.
     */
    async getCurrentContributions(user) {
        await this.linkByEmail(user)

        const stripeCustomers = await this.stripeCustomerDAO.getStripeCustomersForUser(user.id)

        const contributions = []
        for (const stripeCustomerId of stripeCustomers.list) {
            const current = await this.refreshStripeCustomer(stripeCustomers.dictionary[stripeCustomerId])
            for (const subscription of current) {
                contributions.push(ContributionService.toContribution(subscription, user.id))
            }
        }

        contributions.sort((a, b) => (a.startedDate ?? '').localeCompare(b.startedDate ?? ''))

        return contributions
    }

    /**
     * Get a subscription, if it's a current contribution of the user's.
     *
     * @param {Object} user The user.
     * @param {string} subscriptionId The subscription's id (`sub_…`).
     *
     * @return {Promise<{subscription: Object, stripeCustomer: Object}>} The
     * subscription and the link to its Customer.
     *
     * @throws {ServiceError} 'not-found' when it doesn't exist, isn't on one
     * of the user's Customers, or isn't current.
     */
    async getCurrentSubscriptionForUser(user, subscriptionId) {
        let subscription = null
        try {
            subscription = await this.stripeService.retrieveSubscription(subscriptionId)
        } catch (error) {
            if ( error.type === 'StripeInvalidRequestError' && error.code === 'resource_missing' ) {
                throw new ServiceError('not-found',
                    `Subscription(${subscriptionId}) doesn't exist.`)
            }
            throw error
        }

        const stripeCustomerId = ContributionService.getStripeId(subscription.customer)
        const stripeCustomer = stripeCustomerId !== null ? await this.stripeCustomerDAO.getStripeCustomerById(stripeCustomerId) : null
        if ( stripeCustomer === null || stripeCustomer.userId !== user.id ) {
            throw new ServiceError('not-found',
                `Subscription(${subscriptionId}) isn't on one of User(${user.id})'s Customers.`)
        }

        if ( ! ContributionService.isCurrent(subscription) ) {
            throw new ServiceError('not-found',
                `Subscription(${subscriptionId}) is '${subscription.status}', not a current contribution.`)
        }

        return { subscription: subscription, stripeCustomer: stripeCustomer }
    }

    /**
     * Cancel one of the user's contributions, immediately.
     *
     * @param {Object} user The user.
     * @param {string} subscriptionId The subscription's id (`sub_…`).
     *
     * @return {Promise<Object>} The cancelled Contribution.
     *
     * @throws {ServiceError} 'not-found' when it isn't one of the user's
     * current contributions.
     */
    async cancelContribution(user, subscriptionId) {
        const { stripeCustomer } = await this.getCurrentSubscriptionForUser(user, subscriptionId)

        const cancelled = await this.stripeService.cancelSubscription(subscriptionId)

        await this.refreshStripeCustomer(stripeCustomer)

        return ContributionService.toContribution(cancelled, user.id)
    }

    /**
     * Create a Customer Portal session that goes straight to changing the
     * amount of one of the user's contributions. The portal offers the
     * prices in its configuration's "Switch plan" settings.
     *
     * @param {Object} user The user.
     * @param {string} subscriptionId The subscription's id (`sub_…`).
     *
     * @return {Promise<string>} The session's URL. It's short-lived, so use
     * it straight away.
     *
     * @throws {ServiceError} 'not-found' when it isn't one of the user's
     * current contributions.
     */
    async createChangeAmountSession(user, subscriptionId) {
        const { stripeCustomer } = await this.getCurrentSubscriptionForUser(user, subscriptionId)

        const returnUrl = new URL('/account/contribute', this.core.config.host).href

        const session = await this.stripeService.createPortalSession({
            customer: stripeCustomer.stripeCustomerId,
            return_url: returnUrl,
            flow_data: {
                type: 'subscription_update',
                subscription_update: {
                    subscription: subscriptionId
                },
                after_completion: {
                    type: 'redirect',
                    redirect: {
                        return_url: returnUrl
                    }
                }
            }
        })

        return session.url
    }

    /**
     * Cancel every contribution the user has, immediately. For deleting their
     * account.
     *
     * Links Customers by email first (for confirmed users), so contributions
     * we haven't linked yet are cancelled too. Stops at the first error from
     * Stripe, so the caller can keep the account until it succeeds.
     *
     * Does nothing when Stripe is turned off (see
     * StripeService.isConfigured()), which only development allows.
     *
     * @param {Object} user The user, with `id`, `status` and `email`.
     *
     * @return {Promise<Object[]>} The cancelled Contributions.
     */
    async cancelAllForUser(user) {
        // With Stripe turned off (development only), nobody can have started
        // a contribution here, so there's nothing to cancel.  Don't block
        // account deletion over it.
        if ( ! this.stripeService.isConfigured() ) {
            this.core.logger.warn(`Stripe isn't configured, so User(${user.id})'s contributions weren't checked or cancelled.`)
            return []
        }

        await this.linkByEmail(user)

        const stripeCustomers = await this.stripeCustomerDAO.getStripeCustomersForUser(user.id)

        const cancelled = []
        for (const stripeCustomerId of stripeCustomers.list) {
            const subscriptions = await this.stripeService.listSubscriptions(stripeCustomerId)

            for (const subscription of subscriptions) {
                if ( ContributionService.ENDED_STATUSES.includes(subscription.status) ) {
                    continue
                }

                const result = await this.stripeService.cancelSubscription(subscription.id)
                cancelled.push(ContributionService.toContribution(result, user.id))
            }

            if ( stripeCustomers.dictionary[stripeCustomerId].amount !== 0 ) {
                await this.stripeCustomerDAO.updateStripeCustomer({
                    stripeCustomerId: stripeCustomerId,
                    amount: 0
                })
            }
        }

        return cancelled
    }
}
