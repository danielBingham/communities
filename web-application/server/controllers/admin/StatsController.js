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

const { PermissionService }  = require('@communities/backend')

const ControllerError = require('../../errors/ControllerError')

module.exports = class StatsController {

    constructor(core) {
        this.core = core

        this.permissionService = new PermissionService(core)
    }

    /**
     * Count active users from `users.active_date` and `user_activity_history`
     * (feat-292-mau-tracking).  Days and months are UTC.
     *
     * A user active on several platforms counts once in a day's or month's
     * `stat`, and once under each platform in its `platforms`, so the
     * platforms can add up to more than the `stat`.
     *
     * @returns {Promise<Object>} `{ currentlyActive, dau, mau }`:
     * - `currentlyActive` {number}: users whose socket checked in during the
     *   last five minutes.
     * - `dau` {Object[]}: `{ stat, day, platforms }` for each of the last 30
     *   days, newest first, with days nobody was active as 0.
     * - `mau` {Object[]}: `{ stat, month, platforms }` for each of the last 24
     *   months anyone was active, newest first.  `month` is its first day.
     *
     * Days and months are `YYYY-MM-DD` strings, and `platforms` maps each
     * platform with activity to its count.
     */
    async getActiveUserStats() {
        const [ currentlyActiveResults, dauResults, dauPlatformResults, mauResults, mauPlatformResults ] = await Promise.all([
            this.core.database.query(`
                SELECT count(*)::int AS stat FROM users WHERE active_date > now() - interval '5 minutes'
            `, []),
            this.core.database.query(`
                SELECT days.day::date::text AS day, count(DISTINCT user_activity_history.user_id)::int AS stat
                    FROM generate_series((now() AT TIME ZONE 'UTC')::date - 29, (now() AT TIME ZONE 'UTC')::date, interval '1 day') AS days(day)
                        LEFT OUTER JOIN user_activity_history ON user_activity_history.active_date = days.day::date
                    GROUP BY days.day
                    ORDER BY days.day DESC
            `, []),
            this.core.database.query(`
                SELECT active_date::text AS day, platform, count(*)::int AS stat
                    FROM user_activity_history
                    WHERE active_date > (now() AT TIME ZONE 'UTC')::date - 30
                    GROUP BY active_date, platform
            `, []),
            this.core.database.query(`
                SELECT date_trunc('month', active_date::timestamp)::date::text AS month, count(DISTINCT user_id)::int AS stat
                    FROM user_activity_history
                    WHERE active_date >= (date_trunc('month', now() AT TIME ZONE 'UTC') - interval '23 months')::date
                    GROUP BY month
                    ORDER BY month DESC
            `, []),
            this.core.database.query(`
                SELECT date_trunc('month', active_date::timestamp)::date::text AS month, platform, count(DISTINCT user_id)::int AS stat
                    FROM user_activity_history
                    WHERE active_date >= (date_trunc('month', now() AT TIME ZONE 'UTC') - interval '23 months')::date
                    GROUP BY month, platform
            `, [])
        ])

        const dauPlatforms = {}
        for(const row of dauPlatformResults.rows) {
            dauPlatforms[row.day] = { ...dauPlatforms[row.day], [row.platform]: row.stat }
        }

        const mauPlatforms = {}
        for(const row of mauPlatformResults.rows) {
            mauPlatforms[row.month] = { ...mauPlatforms[row.month], [row.platform]: row.stat }
        }

        return {
            currentlyActive: currentlyActiveResults.rows[0].stat,
            dau: dauResults.rows.map((row) => ({
                stat: row.stat,
                day: row.day,
                platforms: dauPlatforms[row.day] ?? {}
            })),
            mau: mauResults.rows.map((row) => ({
                stat: row.stat,
                month: row.month,
                platforms: mauPlatforms[row.month] ?? {}
            }))
        }
    }

    /**
     * GET /admin/stats
     *
     * Respond with the admin dashboard's stats: new users, posts and
     * moderation requests for each of the last 24 months and, with
     * feat-292-mau-tracking enabled, the active user counts from
     * getActiveUserStats().  With it off, `currentlyActive`, `dau` and `mau`
     * are null.
     *
     * @param {Object} request Standard Express request object.
     * @param {Object} response Standard Express response object.
     *
     * @returns {Promise<void>}
     *
     * @throws {ControllerError} 401 'not-authenticated' without a session, and
     * 403 'not-authorized' for anyone who can't administrate the site.
     */
    async getStats(request, response) {
        const currentUser = request.session.user

        if ( ! currentUser ) {
            throw new ControllerError(401, 'not-authenticated',
                `Unauthenticated user attempting to access admin stats.`,
                `You may not access that page while unauthenticated.`)
        }

        const canAdminSite = await this.permissionService.can(currentUser, 'admin', 'Site')
        if ( canAdminSite !== true ) {
            throw new ControllerError(403, 'not-authorized',
                `User(${currentUser.username}) attempting to access admin pages without authorization.`,
                `You're not authorized to administrate the site.`)
        }
        
        const stats =  {
            currentlyActive: null,
            usersPerMonth: [],
            dau: null,
            mau: null,
            postsPerMonth: [],
            moderationsPerMonth: []
        }

        if ( this.core.features.has('feat-292-mau-tracking') ) {
            const activeUserStats = await this.getActiveUserStats()
            stats.currentlyActive = activeUserStats.currentlyActive
            stats.dau = activeUserStats.dau
            stats.mau = activeUserStats.mau
        }

        const [ userGrowthResults, postsPerMonthResults, moderationsPerMonthResults ] = await Promise.all([
            this.core.database.query(`SELECT count(*) as stat, date_trunc('month', created_date) as month FROM users GROUP BY month ORDER BY month DESC LIMIT 24`, []),
            this.core.database.query(`SELECT count(*) as stat, date_trunc('month', created_date) as month FROM posts GROUP BY month ORDER BY month DESC LIMIT 24`, []),
            this.core.database.query(`SELECT count(*) as stat, date_trunc('month', created_date) as month FROM site_moderation GROUP BY month ORDER BY month DESC LIMIT 24`, [])
        ])

        if ( userGrowthResults.rows.length > 0 ) {
            for(const row of userGrowthResults.rows) {
                stats.usersPerMonth.push({
                    stat: row.stat,
                    month: row.month
                })
            }
        }

        if ( postsPerMonthResults.rows.length > 0 ) {
            for(const row of postsPerMonthResults.rows) {
                stats.postsPerMonth.push({
                    stat: row.stat,
                    month: row.month
                })
            }
        }

        if ( moderationsPerMonthResults.rows.length > 0 ) {
            for(const row of moderationsPerMonthResults.rows) {
                stats.moderationsPerMonth.push({
                    stat: row.stat,
                    month: row.month
                })
            }
        }

        response.status(200).json(stats)
    }

}
