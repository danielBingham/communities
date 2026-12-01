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
const DAOError = require('../errors/DAOError')

/**
 * Records user activity: `users.active_date`, and the days in
 * `user_activity_history`.  The socket server calls it, through
 * UserActivityTracker, every time a socket connects and every few minutes
 * while it stays open.
 *
 * It's plain SQL rather than an entity map, because it runs in the socket
 * server, where `core.features` can be null and the base DAO's
 * `needsFeature` checks would throw.
 *
 * Days are UTC days by the database's clock, as `YYYY-MM-DD` strings.  Each
 * write is conditional, so concurrent sockets for the same user are safe:
 * at most one of them updates `active_date` per throttle window, and a day is
 * recorded once per user and platform however many try.
 */
module.exports = class UserActivityDAO {

    constructor(core) {
        this.core = core
    }

    /**
     * Run a query, logging the SQL and turning any database error into a
     * DAOError.
     *
     * @param {string} method The calling method's name, for the log.
     * @param {string} sql The query.
     * @param {any[]} params Its parameters.
     *
     * @returns {Promise<Object>} The node-postgres result.
     *
     * @throws {DAOError} 'query-error' when the query fails.
     */
    async query(method, sql, params) {
        try {
            return await this.core.database.query(sql, params)
        } catch (error) {
            this.core.logger.debug(`Failed to ${method}() with: `,
                `\n\tsql: `, sql)
            this.core.logger.error(error)
            throw new DAOError('query-error', `Failed to ${method}() with database error.`)
        }
    }

    /**
     * Record that a user's socket just connected: set their `active_date` to
     * now, unless it was set less than `throttleSeconds` ago, and record
     * today for `platform`.  One statement, so a connection costs one round
     * trip, and usually no writes at all when the user is already active.
     *
     * @param {string} userId The user who connected.
     * @param {string} platform The session's platform: 'web', 'ios', 'android' or 'test'.
     * @param {number} throttleSeconds How recent an `active_date` is left alone.
     *
     * @returns {Promise<string>} Today, the UTC day by the database's clock, as `YYYY-MM-DD`.
     */
    async recordConnection(userId, platform, throttleSeconds) {
        // Data-modifying CTEs run whether or not the main query reads them.
        // The history row comes from the users table, so a user deleted
        // while their socket stayed open records nothing rather than
        // breaking the foreign key.
        const results = await this.query('recordConnection', `
            WITH touched AS (
                UPDATE users SET active_date = now()
                    WHERE id = $1
                        AND ( active_date IS NULL OR active_date < now() - $3::int * interval '1 second' )
            ), recorded AS (
                INSERT INTO user_activity_history (user_id, platform, active_date)
                    SELECT id, $2::user_activity_platform, (now() AT TIME ZONE 'UTC')::date FROM users WHERE id = $1
                    ON CONFLICT (user_id, active_date, platform) DO NOTHING
            )
            SELECT (now() AT TIME ZONE 'UTC')::date::text AS day
        `, [ userId, platform, throttleSeconds ])

        return results.rows[0].day
    }

    /**
     * Set a user's `active_date` to now, unless it was set less than
     * `throttleSeconds` ago, by this socket or any other of theirs.  When
     * several of their sockets try at once, the row lock makes the others
     * re-check the condition, so only one writes.
     *
     * @param {string} userId The user whose socket checked in.
     * @param {number} throttleSeconds How recent an `active_date` is left alone.
     *
     * @returns {Promise<Object>} `{ day, touched }`: `day` is today, the UTC
     * day by the database's clock, as `YYYY-MM-DD`, and `touched` whether
     * this call wrote `active_date`.
     */
    async touchUser(userId, throttleSeconds) {
        const results = await this.query('touchUser', `
            WITH touched AS (
                UPDATE users SET active_date = now()
                    WHERE id = $1
                        AND ( active_date IS NULL OR active_date < now() - $2::int * interval '1 second' )
                    RETURNING id
            )
            SELECT (now() AT TIME ZONE 'UTC')::date::text AS day, ( SELECT count(*) FROM touched )::int AS touched
        `, [ userId, throttleSeconds ])

        const row = results.rows[0]
        return { day: row.day, touched: row.touched > 0 }
    }

    /**
     * Record that a user was active on `platform` on `day`.  Does nothing if
     * that's already recorded, or if the user no longer exists.
     *
     * @param {string} userId The active user.
     * @param {string} platform The session's platform: 'web', 'ios', 'android' or 'test'.
     * @param {string} day The UTC day, as `YYYY-MM-DD`, from recordConnection() or touchUser().
     *
     * @returns {Promise<void>}
     */
    async recordActiveDay(userId, platform, day) {
        await this.query('recordActiveDay', `
            INSERT INTO user_activity_history (user_id, platform, active_date)
                SELECT id, $2::user_activity_platform, $3::date FROM users WHERE id = $1
                ON CONFLICT (user_id, active_date, platform) DO NOTHING
        `, [ userId, platform, day ])
    }
}
