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

const { API_ROOT, fetchEndpoint } = require('./fetchEndpoint')

// The flag active user tracking is behind.
const ACTIVITY_TRACKING_FEATURE = 'feat-292-mau-tracking'

// The hosts that are this machine, as in setup.js.
const LOCAL_HOSTS = [ 'localhost', '127.0.0.1', '[::1]' ]

/**
 * Whether the tests are running against a shared server, such as staging,
 * where real users are active too.  The active user counts can move there
 * between two reads, so the tests can only check that they went up, not by
 * exactly how much.
 *
 * @returns {boolean} False when API_ROOT is on this machine.
 */
const isSharedServer = function() {
    return ! LOCAL_HOSTS.includes(new URL(API_ROOT).hostname)
}

/**
 * GET /admin/stats, the admin dashboard's stats.  Doesn't throw on a
 * non-2xx, so the permission tests can check the error.
 *
 * @param {Object} session The session, from loginAs() or initialize().
 *
 * @returns {Promise<Object>} The fetchEndpoint() result: `{ status, ok, content, raw }`.
 */
const getStats = async function(session) {
    return await fetchEndpoint('GET', '/admin/stats', { session: session })
}

/**
 * Today's active user count, this month's, and how many are active right
 * now.
 *
 * @param {Object} session An admin's session.
 *
 * @returns {Promise<Object>} `{ today, thisMonth, currentlyActive }`: today's
 * DAU and this month's MAU (0 when there's no row), and the currently active
 * count.
 *
 * @throws {Error} When the stats can't be read.
 */
const getActivity = async function(session) {
    const response = await getStats(session)
    if ( ! response.ok ) {
        throw new Error(`Failed to get stats: ${response.status} ${JSON.stringify(response.content)}`)
    }

    const stats = response.content
    const today = new Date().toISOString().substring(0, 10)
    const thisMonth = `${today.substring(0, 7)}-01`

    return {
        today: stats.dau.find((row) => row.day === today)?.stat ?? 0,
        thisMonth: stats.mau.find((row) => row.month === thisMonth)?.stat ?? 0,
        currentlyActive: stats.currentlyActive
    }
}

/**
 * Wait until `check` returns true, trying every 100ms.  The server records
 * activity without waiting for it, so the stats catch up a moment after a
 * socket opens.
 *
 * @param {Function} check An async function returning whether to stop.
 * @param {number} [timeout=5000] How long to wait, in milliseconds.
 *
 * @returns {Promise<boolean>} Whether `check` returned true before the timeout.
 */
const waitFor = async function(check, timeout = 5000) {
    const until = Date.now() + timeout
    while ( Date.now() < until ) {
        if ( await check() ) {
            return true
        }
        await new Promise((resolve) => setTimeout(resolve, 100))
    }
    return false
}

module.exports = {
    ACTIVITY_TRACKING_FEATURE: ACTIVITY_TRACKING_FEATURE,
    isSharedServer: isSharedServer,
    getStats: getStats,
    getActivity: getActivity,
    waitFor: waitFor
}
