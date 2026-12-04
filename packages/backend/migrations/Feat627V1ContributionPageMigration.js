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
const BaseMigration = require('./BaseMigration')

/**
 * Adds `stripe_customers`: the Stripe Customers we've linked to each user,
 * with the monthly amount of their current contributions.
 *
 * Contributions themselves live in Stripe. This table only remembers which
 * Customers belong to which user (Payment Links create a new Customer for
 * every checkout, so a user can have several), and keeps each Customer's
 * current monthly amount so contributions can be totaled from the database.
 *
 * It's a new enum, a new table and an index, so it's entirely in the
 * initialization phase. There's no data to migrate: users are linked as they
 * visit the contribution page.
 */
module.exports = class Feat627V1ContributionPageMigration extends BaseMigration {

    constructor(core) {
        super(core)
    }

    /**
     * Create the `stripe_customer_link_type` enum, the `stripe_customers`
     * table and its `user_id` index. Safe to run twice.
     *
     * @return {Promise<void>}
     */
    async initForward() {
        // CREATE TYPE has no IF NOT EXISTS, so ignore the error it raises
        // when the type is already there.
        await this.core.database.query(`
            DO $$ BEGIN
                CREATE TYPE stripe_customer_link_type AS ENUM('checkout-session', 'email');
            EXCEPTION
                WHEN duplicate_object THEN null;
            END $$
        `, [])

        // `amount` is in cents per month: the total of the Customer's
        // current subscriptions, or 0 when it has none.
        await this.core.database.query(`
            CREATE TABLE IF NOT EXISTS stripe_customers (
                stripe_customer_id text PRIMARY KEY,
                user_id uuid REFERENCES users (id) ON DELETE CASCADE NOT NULL,
                linked_by stripe_customer_link_type NOT NULL,

                amount integer NOT NULL DEFAULT 0,

                created_date timestamptz,
                updated_date timestamptz
            )
        `, [])

        await this.core.database.query(`CREATE INDEX IF NOT EXISTS stripe_customers__user_id ON stripe_customers (user_id)`, [])
    }

    /**
     * Drop the index, the table and the enum: the reverse of initForward().
     *
     * @return {Promise<void>}
     */
    async initBack() {
        await this.core.database.query(`DROP INDEX IF EXISTS stripe_customers__user_id`, [])

        await this.core.database.query(`DROP TABLE IF EXISTS stripe_customers`, [])

        await this.core.database.query(`DROP TYPE IF EXISTS stripe_customer_link_type`, [])
    }

    async migrateForward(targets) { }

    async migrateBack(targets) { }
}
