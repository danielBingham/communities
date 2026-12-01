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
 * Adds active user tracking: `users.active_date`, the last time each user's
 * socket checked in, and `user_activity_history`, one row for each UTC day a
 * user was active on each platform, which the admin stats count for Daily
 * and Monthly Active Users.
 *
 * Initialization adds the column, the platform enum, the table and its
 * index.  Migration fills `active_date` for existing users from their last
 * authentication attempt, or their join date if they've never had one, so
 * the admin user list can sort by it from the start.  The history isn't
 * backfilled: it starts when the flag is enabled.
 */
module.exports = class Feat292MauTrackingMigration extends BaseMigration {

    constructor(core) {
        super(core)
    }

    /**
     * Add the `active_date` column, the `user_activity_platform` enum, and
     * the `user_activity_history` table and its index.  Each statement is
     * safe to run twice.
     *
     * @returns {Promise<void>}
     */
    async initForward() {
        // Deliberately not indexed: sockets update it every few minutes, and
        // an unindexed column keeps those updates HOT.
        await this.core.database.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS active_date timestamptz`, [])

        // The session's platforms.  'test' is the integration tests' platform,
        // which only development and staging accept.
        await this.core.database.query(`
            DO $$ BEGIN
                CREATE TYPE user_activity_platform AS ENUM('web', 'ios', 'android', 'test');
            EXCEPTION
                WHEN duplicate_object THEN null;
            END $$
        `, [])

        // One row per user, per UTC day, per platform they were active on.
        // The unique constraint's index (user_id, ...) also serves the
        // cascade when a user is deleted.
        await this.core.database.query(`
            CREATE TABLE IF NOT EXISTS user_activity_history (
                id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
                user_id uuid REFERENCES users (id) ON DELETE CASCADE NOT NULL,
                platform user_activity_platform NOT NULL,
                active_date date NOT NULL,

                CONSTRAINT user_activity_history__user_id_active_date_platform_unique UNIQUE (user_id, active_date, platform)
            )
        `, [])

        // The stats count by day and month, so this lets them answer from
        // the index alone.
        await this.core.database.query(`
            CREATE INDEX IF NOT EXISTS user_activity_history__active_date_user_id_platform
                ON user_activity_history (active_date, user_id, platform)
        `, [])
    }

    /**
     * Drop everything `initForward()` added.  This permanently deletes the
     * activity history.
     *
     * @returns {Promise<void>}
     */
    async initBack() {
        await this.core.database.query(`DROP INDEX IF EXISTS user_activity_history__active_date_user_id_platform`, [])
        await this.core.database.query(`DROP TABLE IF EXISTS user_activity_history`, [])
        await this.core.database.query(`DROP TYPE IF EXISTS user_activity_platform`, [])
        await this.core.database.query(`ALTER TABLE users DROP COLUMN IF EXISTS active_date`, [])
    }

    /**
     * Fill `active_date` for users who don't have one yet, from their last
     * authentication attempt, or their join date if they've never had one.
     *
     * @param {Object[]} targets Ignored: this migrates every user.
     *
     * @returns {Promise<void>}
     */
    async migrateForward(targets) {
        await this.core.database.query(`
            UPDATE users SET active_date = COALESCE(last_authentication_attempt_date, created_date)
                WHERE active_date IS NULL
        `, [])
    }

    /**
     * Clear `active_date` for every user, the reverse of `migrateForward()`.
     *
     * @param {Object[]} targets Ignored: this migrates every user.
     *
     * @returns {Promise<void>}
     */
    async migrateBack(targets) {
        await this.core.database.query(`UPDATE users SET active_date = NULL`, [])
    }
}
