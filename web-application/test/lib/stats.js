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

const { fetchEndpoint } = require('./fetchEndpoint')

// The flag active user tracking is behind.
const ACTIVITY_TRACKING_FEATURE = 'feat-292-mau-tracking'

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
 * Today's count of active users on the `test` platform, the integration
 * tests' platform, and this month's.  Real users are never on `test`, so
 * these move only when the tests' sockets do, even on staging.
 *
 * @param {Object} session An admin's session.
 *
 * @returns {Promise<Object>} `{ today, thisMonth, currentlyActive }`: the
 * `test` platform's DAU for today and MAU for this month (0 when there's no
 * row), and the site-wide currently active count.
 *
 * @throws {Error} When the stats can't be read.
 */
const getTestPlatformActivity = async function(session) {
    const response = await getStats(session)
    if ( ! response.ok ) {
        throw new Error(`Failed to get stats: ${response.status} ${JSON.stringify(response.content)}`)
    }

    const stats = response.content
    const today = new Date().toISOString().substring(0, 10)
    const thisMonth = `${today.substring(0, 7)}-01`

    const day = stats.dau.find((row) => row.day === today)
    const month = stats.mau.find((row) => row.month === thisMonth)

    return {
        today: day?.platforms?.test ?? 0,
        thisMonth: month?.platforms?.test ?? 0,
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
    getStats: getStats,
    getTestPlatformActivity: getTestPlatformActivity,
    waitFor: waitFor
}
