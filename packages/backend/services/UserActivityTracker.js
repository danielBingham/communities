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
const UserActivityDAO = require('../daos/UserActivityDAO')

// The session platforms the activity history records.  Anything else is
// recorded as 'web', which is what the session defaults to.
const PLATFORMS = [ 'web', 'ios', 'android', 'test' ]

/**
 * Tracks one socket connection's activity, for active user counts and each
 * user's `activeDate`.  The socket server makes one for each connection,
 * calls connect() when it opens and ping() on each of the client's pings
 * (every 30 seconds).
 *
 * It keeps the database writes down:
 *
 * - A ping does nothing at all until THROTTLE_SECONDS have passed since this
 *   connection last wrote, so most pings cost no query.
 * - When it does write, the update to `users.active_date` is conditional, so
 *   at most one of a user's connections writes per window, however many
 *   tabs and devices they have open.
 * - It remembers the UTC day it last recorded, and only inserts into the
 *   history when the day changes.  Duplicate inserts from other connections
 *   do nothing.
 *
 * So `activeDate` is at most THROTTLE_SECONDS plus one ping (three minutes)
 * behind, well inside the five minutes "currently active" allows, and a new
 * day is recorded within three minutes of midnight UTC.
 */
module.exports = class UserActivityTracker {

    // How long a connection waits between writes, and how recent an
    // `active_date` the database leaves alone.
    static THROTTLE_SECONDS = 150

    /**
     * @param {Object} core The core, for the database.
     * @param {string} userId The connection's user.
     * @param {string} platform The connection's session platform.
     * @param {Object} [options]
     * @param {UserActivityDAO} [options.dao] The DAO to use; defaults to a new one.
     * @param {Function} [options.now] Returns the current time in
     * milliseconds; defaults to Date.now.  For tests.
     */
    constructor(core, userId, platform, options) {
        this.core = core
        this.userId = userId
        this.platform = PLATFORMS.includes(platform) ? platform : 'web'

        this.dao = options?.dao ?? new UserActivityDAO(core)
        this.now = options?.now ?? Date.now

        // When this connection last tried to write, in milliseconds, or null
        // if it hasn't.
        this.lastAttempt = null

        // The UTC day this connection last recorded, as `YYYY-MM-DD`, or null
        // if it hasn't.
        this.lastDay = null
    }

    /**
     * Record the connection: the user is active now, and today, on this
     * platform.
     *
     * @returns {Promise<void>}
     */
    async connect() {
        this.lastAttempt = this.now()
        this.lastDay = await this.dao.recordConnection(this.userId, this.platform, UserActivityTracker.THROTTLE_SECONDS)
    }

    /**
     * Record a ping, if THROTTLE_SECONDS have passed since this connection
     * last wrote: bring the user's `activeDate` up to date, and record the
     * day if it has changed since this connection last did.
     *
     * If a write fails, the connection waits THROTTLE_SECONDS before
     * trying again, and records the day then if it didn't manage to.
     *
     * @returns {Promise<boolean>} Whether it went to the database.
     */
    async ping() {
        const now = this.now()
        if ( this.lastAttempt !== null && now - this.lastAttempt < UserActivityTracker.THROTTLE_SECONDS * 1000 ) {
            return false
        }

        // Set before waiting on the database, so a slow write can't let the
        // next ping through too.
        this.lastAttempt = now

        const { day } = await this.dao.touchUser(this.userId, UserActivityTracker.THROTTLE_SECONDS)

        // Another of the user's connections may have won the update, but
        // this one still records the day for its own platform.
        if ( day !== this.lastDay ) {
            await this.dao.recordActiveDay(this.userId, this.platform, day)
            this.lastDay = day
        }

        return true
    }
}
