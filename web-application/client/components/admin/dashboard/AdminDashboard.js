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

import StatChart from './StatChart'

import './AdminDashboard.css'

/**
 * One card on the dashboard: a title over a chart of the stat.
 *
 * @param {Object} props
 * @param {string} props.title The card's title, which also names the chart.
 * @param {Object[]|null} [props.stats] The stat's rows from the server.
 * @param {string} [props.granularity='month'] 'day' or 'month'.
 *
 * @returns {JSX.Element}
 */
const AdminDashboardElement = function({ title, stats, granularity }) {
    return (
        <Card className="admin-dashboard-element">
            <ComponentErrorBoundary fallback={<span>Failed to load { title }</span>}>
                <div className="admin-dashboard-element__header">{ title }</div>
                <StatChart title={title} rows={stats} granularity={granularity} />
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
            <AdminDashboardElement title="Daily Active Users" stats={stats.dau} granularity="day" />
            <AdminDashboardElement title="Monthly Active Users" stats={stats.mau} />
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
