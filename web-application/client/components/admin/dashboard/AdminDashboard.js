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
import { useEffect } from 'react'
import { useSelector } from 'react-redux'

import { getStats } from '/state/admin'

import { useRequest } from '/lib/hooks/useRequest'

import Card from '/components/ui/Card'
import Spinner from '/components/Spinner'
import ComponentErrorBoundary from '/components/errors/ComponentErrorBoundary'

import './AdminDashboard.css'

// The platforms in the order the dashboard lists them, with their labels.
const PLATFORM_LABELS = {
    web: 'Web',
    ios: 'iOS',
    android: 'Android',
    test: 'Test'
}

/**
 * The label for one row of a stat: its day or month, in UTC.
 *
 * @param {Object} row The row: `{ stat, day }` or `{ stat, month }`.  `day`
 * is a `YYYY-MM-DD` string; `month` is a timestamp or a `YYYY-MM-DD` string
 * for its first day.
 * @param {Object} [options]
 * @param {string} [options.granularity='month'] 'day' or 'month'.
 * @param {boolean} [options.markInProgress=false] Mark today, or this month,
 * "so far", since its count is still going up.
 * @param {Date} [options.now] The current time; defaults to now.  For tests.
 *
 * @returns {string} Such as "December 2026", "Dec 1, 2026" or "Dec 1, 2026 (so far)".
 */
export const formatStatLabel = function(row, options) {
    const granularity = options?.granularity ?? 'month'
    const today = ( options?.now ?? new Date() ).toISOString().substring(0, 10)

    let label = null
    let inProgress = false
    if ( granularity === 'day' ) {
        label = new Date(row.day).toLocaleString('default', { timeZone: 'UTC', month: 'short', day: 'numeric', year: 'numeric' })
        inProgress = row.day === today
    } else {
        const date = new Date(row.month)
        label = date.toLocaleString('default', { timeZone: 'UTC', month: 'long', year: 'numeric' })
        inProgress = date.toISOString().substring(0, 7) === today.substring(0, 7)
    }

    return options?.markInProgress === true && inProgress ? `${label} (so far)` : label
}

/**
 * A stat's count on each platform, such as "Web 12 · iOS 3", in a fixed
 * platform order.
 *
 * @param {Object} [platforms] Each platform's count, by platform.
 *
 * @returns {string|null} The counts, or null when there are none.
 */
export const formatPlatforms = function(platforms) {
    if ( ! platforms ) {
        return null
    }

    const counts = []
    for(const [ platform, label ] of Object.entries(PLATFORM_LABELS)) {
        if ( platforms[platform] ) {
            counts.push(`${label} ${platforms[platform]}`)
        }
    }
    return counts.length > 0 ? counts.join(' · ') : null
}

/**
 * The rows of one dashboard card: a label and a count for each day or month,
 * newest first, with the count on each platform where the stat has them.
 *
 * @param {Object} props
 * @param {Object[]|null} [props.stats] The rows; nothing is shown without them.
 * @param {string} [props.granularity='month'] 'day' or 'month'.
 * @param {boolean} [props.markInProgress=false] Mark the current day or
 * month "so far".
 *
 * @returns {JSX.Element}
 */
const AdminDashboardElementData = function({ stats, granularity, markInProgress }) {
    const views = []
    if ( stats !== undefined && stats !== null && stats.length > 0 ) {
        for(const row of stats ) {
            const platforms = formatPlatforms(row.platforms)
            views.push(
                <div key={granularity === 'day' ? row.day : row.month} className="admin-dashboard-element__row">
                    <div>{ formatStatLabel(row, { granularity: granularity, markInProgress: markInProgress }) }</div>
                    <div>
                        { row.stat }
                        { platforms && <div className="admin-dashboard-element__platforms">{ platforms }</div> }
                    </div>
                </div>
            )
        }
    }

    return (
        <div className="admin-dashboard-element__data">
            { views }
        </div>

    )
}

/**
 * One card on the dashboard: a title over a stat's rows.
 *
 * @param {Object} props
 * @param {string} [props.className] Classes for the card.
 * @param {string} props.title The card's title.
 * @param {Object[]|null} [props.stats] The stat's rows.
 * @param {string} [props.granularity='month'] See AdminDashboardElementData.
 * @param {boolean} [props.markInProgress=false] See AdminDashboardElementData.
 *
 * @returns {JSX.Element}
 */
const AdminDashboardElement = function({ className, title, stats, granularity, markInProgress }) {
    return (
        <Card className={className}>
            <ComponentErrorBoundary fallback={<span>Failed to load { title }</span>}>
                <div className="admin-dashboard-element__header">{ title }</div>
                <AdminDashboardElementData stats={stats} granularity={granularity} markInProgress={markInProgress} />
            </ComponentErrorBoundary>
        </Card>
    )
}

/**
 * The row across the top of the dashboard: how many users have the app open
 * right now, for timing releases.
 *
 * @param {Object} props
 * @param {number} props.count Users whose socket checked in during the last
 * five minutes.
 *
 * @returns {JSX.Element}
 */
const AdminDashboardCurrentlyActive = function({ count }) {
    return (
        <Card className="admin-dashboard-currently-active">
            <div className="admin-dashboard-element__header">Currently Active Users</div>
            <div className="admin-dashboard-currently-active__count">{ count }</div>
            <div className="admin-dashboard-currently-active__explanation">Users with the app open in the last 5 minutes.</div>
        </Card>
    )
}

const AdminDashboardData = function() {
    const stats = useSelector((state) => state.admin.stats)
    const [ request, makeRequest ] = useRequest()

    useEffect(() => {
        makeRequest(getStats())
    }, [])

    if ( ! request || request?.state === 'pending') {
        return (
            <div className="admin-dashboard-data">
                <Spinner />
            </div>
        )
    } else if ( request?.state === 'failed' ) {
        return (
            <div className="admin-dashboard-data">
                Request failed.  Try refreshing to reload.
            </div>
        )
    }

    return (
        <div className="admin-dashboard-data admin-dashboard-data__grid">
            { stats.currentlyActive !== null && stats.currentlyActive !== undefined && <AdminDashboardCurrentlyActive count={stats.currentlyActive} /> }
            <AdminDashboardElement title="Users per Month" stats={stats.usersPerMonth} />
            <AdminDashboardElement title="Daily Active Users" stats={stats.dau} granularity="day" markInProgress={true} />
            <AdminDashboardElement title="Monthly Active Users" stats={stats.mau} granularity="month" markInProgress={true} />
            <AdminDashboardElement title="Posts Per Month" stats={stats.postsPerMonth} />
            <AdminDashboardElement title="Moderation Requests per Month" stats={stats.moderationsPerMonth} />
        </div>
    )
}

const AdminDashboard = function() {
    return (
        <div className="admin-dashboard">
            <h2>Dashboard</h2>
            <ComponentErrorBoundary fallback={<span>Dashboard failed to load.</span>}>
                <AdminDashboardData />
            </ComponentErrorBoundary>
        </div>
    )
}

export default AdminDashboard
