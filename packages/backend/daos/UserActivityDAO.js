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
 * User activity: the days in `user_activity_history`, one row per user per
 * UTC day they were active, and the writes that keep it and
 * `users.active_date` up to date.  The socket server writes through it, by
 * way of UserActivityTracker, when a socket connects and every few minutes
 * while it stays open.
 *
 * The writes are conditional, so concurrent sockets for the same user are
 * safe: at most one of them updates `active_date` per throttle window, and a
 * day is recorded once per user however many try.  Days are UTC days by the
 * database's clock, as `YYYY-MM-DD` strings.
 */
module.exports = class UserActivityDAO extends DAO {

    constructor(core) {
        super(core)

        this.core = core

        this.entityMaps = {
            'UserActivity': {
                table: 'user_activity_history',
                fields: {
                    'id': {
                        insert: DAO.INSERT.PRIMARY,
                        update: DAO.UPDATE.PRIMARY,
                        select: DAO.SELECT.ALWAYS,
                        key: 'id'
                    },
                    'user_id': {
                        insert: DAO.INSERT.REQUIRE,
                        update: DAO.UPDATE.DENY,
                        select: DAO.SELECT.ALWAYS,
                        key: 'userId'
                    },
                    // A UTC day.  node-postgres reads a `date` as a Date at
                    // the server's local midnight, which is UTC midnight on
                    // our servers; cast it to text in SQL where that matters.
                    'active_date': {
                        insert: DAO.INSERT.REQUIRE,
                        update: DAO.UPDATE.DENY,
                        select: DAO.SELECT.ALWAYS,
                        key: 'activeDate'
                    }
                }
            }
        }
    }

    getUserActivitySelectionString() {
        return this.getSelectionString('UserActivity')
    }

    hydrateUserActivity(row) {
        return this.hydrate('UserActivity', row)
    }

    hydrateUserActivities(rows) {
        const dictionary = {}
        const list = []

        for(const row of rows) {
            if ( ! ( row.UserActivity_id in dictionary ) ) {
                dictionary[row.UserActivity_id] = this.hydrateUserActivity(row)
                list.push(row.UserActivity_id)
            }
        }

        return { dictionary: dictionary, list: list }
    }

    /**
     * Select rows of `user_activity_history`, newest day first unless
     * `query.order` says otherwise.
     *
     * @param {Object} [query]
     * @param {string} [query.where] A WHERE clause, without the `WHERE`.
     * @param {any[]} [query.params] Its parameters.
     * @param {string} [query.order] An ORDER BY clause, without the `ORDER BY`.
     *
     * @returns {Promise<Object>} `{ dictionary, list }` of UserActivity, by id.
     */
    async selectUserActivities(query) {
        const where = query?.where ? `WHERE ${query.where}` : ''
        const params = query?.params ? [ ...query.params ] : []
        const order = query?.order ? `ORDER BY ${query.order}` : `ORDER BY user_activity_history.active_date DESC`

        const sql = `
            SELECT
                ${this.getUserActivitySelectionString()}
            FROM user_activity_history
            ${where}
            ${order}
        `

        const results = await this.core.database.query(sql, params)
        return this.hydrateUserActivities(results.rows)
    }

    /**
     * Record that a user's socket just connected: set their `active_date` to
     * now, unless it was set less than `throttleSeconds` ago, and record
     * today.  One statement, so a connection costs one round trip, and
     * usually no writes at all when the user is already active.
     *
     * @param {string} userId The user who connected.
     * @param {number} throttleSeconds How recent an `active_date` is left alone.
     *
     * @returns {Promise<string>} Today, the UTC day by the database's clock, as `YYYY-MM-DD`.
     */
    async recordConnection(userId, throttleSeconds) {
        // Data-modifying CTEs run whether or not the main query reads them.
        // The history row comes from the users table, so a user deleted
        // while their socket stayed open records nothing rather than
        // breaking the foreign key.
        const results = await this.core.database.query(`
            WITH touched AS (
                UPDATE users SET active_date = now()
                    WHERE id = $1
                        AND ( active_date IS NULL OR active_date < now() - $2::int * interval '1 second' )
            ), recorded AS (
                INSERT INTO user_activity_history (user_id, active_date)
                    SELECT id, (now() AT TIME ZONE 'UTC')::date FROM users WHERE id = $1
                    ON CONFLICT (user_id, active_date) DO NOTHING
            )
            SELECT (now() AT TIME ZONE 'UTC')::date::text AS day
        `, [ userId, throttleSeconds ])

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
        const results = await this.core.database.query(`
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
     * Record that a user was active on `day`.  Does nothing if that's
     * already recorded, or if the user no longer exists.  (DAO.insert()
     * can't skip a duplicate, which a user with several sockets will often
     * send.)
     *
     * @param {string} userId The active user.
     * @param {string} day The UTC day, as `YYYY-MM-DD`, from recordConnection() or touchUser().
     *
     * @returns {Promise<void>}
     */
    async recordActiveDay(userId, day) {
        await this.core.database.query(`
            INSERT INTO user_activity_history (user_id, active_date)
                SELECT id, $2::date FROM users WHERE id = $1
                ON CONFLICT (user_id, active_date) DO NOTHING
        `, [ userId, day ])
    }
}
