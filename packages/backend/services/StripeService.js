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

const Stripe = require('stripe')

const ServiceError = require('../errors/ServiceError')

/**
 * A thin wrapper around the Stripe SDK: the only place that talks to Stripe,
 * so the rest of the code (and its tests) never touch the SDK directly.
 *
 * The SDK client is created on first use rather than in the constructor, so
 * the apps start, and everything else works, without Stripe configured.
 * Setting `stripe.secretKey` to 'disabled' (or leaving it out of a
 * development configuration) turns Stripe off: see isConfigured().
 *
 * Errors from Stripe are thrown as the SDK's own errors (`StripeCardError`,
 * `StripeInvalidRequestError` and so on, identified by `error.type`).
 */
module.exports = class StripeService {

    /**
     * The Stripe API version we're written against. stripe-node 23.2.0 pins
     * the same one; setting it here keeps it visible in our code.
     */
    static API_VERSION = '2026-11-18.endive'

    /**
     * The `stripe.secretKey` that turns Stripe off, for development
     * environments without a Stripe sandbox. The config loader stops the app
     * when an `env:` value is empty, so "off" needs a value of its own.
     */
    static DISABLED = 'disabled'

    constructor(core) {
        this.core = core

        this.client = null
    }

    /**
     * Whether this environment has a Stripe key. Without one, every call to
     * Stripe throws 'stripe-not-configured', and there are no contributions
     * to find or cancel.
     *
     * Staging and production always have one: their configurations read it
     * from Parameter Store, and the app doesn't start if it's missing.
     *
     * @return {boolean} False when `stripe.secretKey` is missing, empty or
     * 'disabled'.
     */
    isConfigured() {
        const secretKey = this.core.config.stripe?.secretKey
        return typeof secretKey === 'string'
            && secretKey !== ''
            && secretKey !== StripeService.DISABLED
    }

    /**
     * Get the Stripe SDK client, creating it the first time.
     *
     * @return {Stripe} The client.
     *
     * @throws {ServiceError} 'stripe-not-configured' when Stripe is turned
     * off (see isConfigured()).
     */
    getClient() {
        if ( this.client !== null ) {
            return this.client
        }

        if ( ! this.isConfigured() ) {
            throw new ServiceError('stripe-not-configured',
                `Stripe is not configured: stripe.secretKey is missing or '${StripeService.DISABLED}'.`)
        }

        this.client = Stripe(this.core.config.stripe.secretKey, {
            apiVersion: StripeService.API_VERSION,
            maxNetworkRetries: 2,
            timeout: 20000,
            appInfo: {
                name: 'Communities',
                url: 'https://communities.social'
            }
        })

        return this.client
    }

    /**
     * Find Stripe Customers by email. Stripe matches the email exactly,
     * including its case.
     *
     * @param {string} email The email to look for.
     *
     * @return {Promise<Object[]>} Up to 100 matching Customers.
     */
    async listCustomersByEmail(email) {
        const results = await this.getClient().customers.list({ email: email, limit: 100 })
        return results.data
    }

    /**
     * @param {string} checkoutSessionId The Checkout Session's id (`cs_…`).
     *
     * @return {Promise<Object>} The Checkout Session.
     */
    async retrieveCheckoutSession(checkoutSessionId) {
        return await this.getClient().checkout.sessions.retrieve(checkoutSessionId)
    }

    /**
     * List a Customer's subscriptions that haven't been cancelled (Stripe
     * leaves cancelled ones out unless asked for them).
     *
     * @param {string} customerId The Stripe Customer's id (`cus_…`).
     *
     * @return {Promise<Object[]>} Up to 100 subscriptions, newest first.
     */
    async listSubscriptions(customerId) {
        const results = await this.getClient().subscriptions.list({ customer: customerId, limit: 100 })
        return results.data
    }

    /**
     * @param {string} subscriptionId The subscription's id (`sub_…`).
     *
     * @return {Promise<Object>} The subscription.
     */
    async retrieveSubscription(subscriptionId) {
        return await this.getClient().subscriptions.retrieve(subscriptionId)
    }

    /**
     * Cancel a subscription immediately. With Stripe's defaults there's no
     * proration credit and no final invoice: the customer just isn't charged
     * again.
     *
     * @param {string} subscriptionId The subscription's id (`sub_…`).
     *
     * @return {Promise<Object>} The cancelled subscription.
     */
    async cancelSubscription(subscriptionId) {
        return await this.getClient().subscriptions.cancel(subscriptionId)
    }

    /**
     * Create a Customer Portal session.
     *
     * @param {Object} parameters The session's parameters, as Stripe's API
     * takes them (`customer`, `return_url`, `flow_data`, ...).
     *
     * @return {Promise<Object>} The session. Its `url` is short-lived.
     */
    async createPortalSession(parameters) {
        return await this.getClient().billingPortal.sessions.create(parameters)
    }
}
