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

const DAO = require('./DAO')

/**
 * The `stripe_customers` table: which Stripe Customers belong to which user,
 * and each Customer's current monthly contribution in cents. Stripe owns
 * everything else about them.
 *
 *  {
 *      stripeCustomerId: 'cus_…',
 *      userId: '<uuid>',
 *      linkedBy: 'checkout-session' | 'email',
 *      amount: 1000,
 *      createdDate: '<timestamp>',
 *      updatedDate: '<timestamp>'
 *  }
 *
 * The table only exists once `feat-627-v1-contribution-page` has been
 * initialized, so only use this DAO behind that flag.
 */
module.exports = class StripeCustomerDAO extends DAO {

    constructor(core) {
        super(core)

        this.core = core

        this.entityMaps = {
            'StripeCustomer': {
                table: 'stripe_customers',
                fields: {
                    'stripe_customer_id': {
                        insert: DAO.INSERT.REQUIRE,
                        update: DAO.UPDATE.PRIMARY,
                        select: DAO.SELECT.ALWAYS,
                        key: 'stripeCustomerId'
                    },
                    'user_id': {
                        insert: DAO.INSERT.REQUIRE,
                        update: DAO.UPDATE.DENY,
                        select: DAO.SELECT.ALWAYS,
                        key: 'userId'
                    },
                    'linked_by': {
                        insert: DAO.INSERT.REQUIRE,
                        update: DAO.UPDATE.DENY,
                        select: DAO.SELECT.ALWAYS,
                        key: 'linkedBy'
                    },
                    'amount': {
                        insert: DAO.INSERT.ALLOW,
                        insertDefault: () => 0,
                        update: DAO.UPDATE.ALLOW,
                        select: DAO.SELECT.ALWAYS,
                        key: 'amount'
                    },
                    'created_date': {
                        insert: DAO.INSERT.OVERRIDE,
                        insertOverride: 'now()',
                        update: DAO.UPDATE.DENY,
                        select: DAO.SELECT.ALWAYS,
                        key: 'createdDate'
                    },
                    'updated_date': {
                        insert: DAO.INSERT.OVERRIDE,
                        insertOverride: 'now()',
                        update: DAO.UPDATE.OVERRIDE,
                        updateOverride: 'now()',
                        select: DAO.SELECT.ALWAYS,
                        key: 'updatedDate'
                    }
                }
            }
        }
    }

    /**
     * @return {string} The SELECT list for a StripeCustomer.
     */
    getStripeCustomerSelectionString() {
        return this.getSelectionString('StripeCustomer')
    }

    /**
     * @param {Object} row A row selected with getStripeCustomerSelectionString().
     *
     * @return {Object} The StripeCustomer.
     */
    hydrateStripeCustomer(row) {
        return this.hydrate('StripeCustomer', row)
    }

    /**
     * @param {Object[]} rows Rows selected with getStripeCustomerSelectionString().
     *
     * @return {{dictionary: Object, list: string[]}} The StripeCustomers,
     * keyed by `stripeCustomerId`, and their ids in order.
     */
    hydrateStripeCustomers(rows) {
        const dictionary = {}
        const list = []

        for(const row of rows) {
            if ( ! ( row.StripeCustomer_stripeCustomerId in dictionary)) {
                dictionary[row.StripeCustomer_stripeCustomerId] = this.hydrateStripeCustomer(row)
                list.push(row.StripeCustomer_stripeCustomerId)
            }
        }

        return { dictionary: dictionary, list: list }
    }

    /**
     * @param {string} stripeCustomerId The Stripe Customer's id (`cus_…`).
     *
     * @return {Promise<Object|null>} The StripeCustomer, or null if that
     * Customer isn't linked to anyone.
     */
    async getStripeCustomerById(stripeCustomerId) {
        const results = await this.selectStripeCustomers({
            where: `stripe_customers.stripe_customer_id = $1`,
            params: [ stripeCustomerId ]
        })

        if ( ! (stripeCustomerId in results.dictionary)) {
            return null
        }

        return results.dictionary[stripeCustomerId]
    }

    /**
     * @param {string} userId The user's id.
     *
     * @return {Promise<{dictionary: Object, list: string[]}>} Every Stripe
     * Customer linked to the user, oldest first.
     */
    async getStripeCustomersForUser(userId) {
        return await this.selectStripeCustomers({
            where: `stripe_customers.user_id = $1`,
            params: [ userId ]
        })
    }

    /**
     * @param {Object} query
     * @param {string} [query.where] The WHERE clause, with `$n` placeholders.
     * @param {Array} [query.params] The placeholders' values.
     * @param {string} [query.order] The ORDER BY clause. Defaults to oldest first.
     *
     * @return {Promise<{dictionary: Object, list: string[]}>} The matching
     * StripeCustomers.
     */
    async selectStripeCustomers(query) {
        const where = query.where ? `WHERE ${query.where}` : ''
        const params = query.params ? [ ...query.params ] : []
        const order = query.order ? `ORDER BY ${query.order}` : `ORDER BY stripe_customers.created_date ASC`

        const sql = `
            SELECT
                ${this.getStripeCustomerSelectionString()}
            FROM stripe_customers
            ${where}
            ${order}
        `

        const results = await this.core.database.query(sql, params)

        return this.hydrateStripeCustomers(results.rows)
    }

    /**
     * Link a Stripe Customer to a user, unless it's already linked.
     *
     * A Customer is only ever linked to one user. If it's already linked
     * (to this user or another), the existing link is left alone, and the
     * caller should check the returned row's `userId`.
     *
     * @param {Object} stripeCustomer
     * @param {string} stripeCustomer.stripeCustomerId The Stripe Customer's id.
     * @param {string} stripeCustomer.userId The user it belongs to.
     * @param {string} stripeCustomer.linkedBy 'checkout-session' or 'email'.
     * @param {number} [stripeCustomer.amount] Its monthly amount, in cents.
     *
     * @return {Promise<Object>} The StripeCustomer as it is now: the new link,
     * or the one that was already there.
     */
    async linkStripeCustomer(stripeCustomer) {
        await this.core.database.query(`
            INSERT INTO stripe_customers (stripe_customer_id, user_id, linked_by, amount, created_date, updated_date)
                VALUES ($1, $2, $3, $4, now(), now())
            ON CONFLICT (stripe_customer_id) DO NOTHING
        `, [
            stripeCustomer.stripeCustomerId,
            stripeCustomer.userId,
            stripeCustomer.linkedBy,
            stripeCustomer.amount ?? 0
        ])

        return await this.getStripeCustomerById(stripeCustomer.stripeCustomerId)
    }

    /**
     * Update a StripeCustomer. Only `amount` can change.
     *
     * @param {Object} stripeCustomer
     * @param {string} stripeCustomer.stripeCustomerId The Stripe Customer's id.
     * @param {number} stripeCustomer.amount Its monthly amount, in cents.
     *
     * @return {Promise<void>}
     */
    async updateStripeCustomer(stripeCustomer) {
        await this.update('StripeCustomer', stripeCustomer)
    }
}
