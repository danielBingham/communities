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

/**
 * Change the notification setting a member of a group has for it, as a
 * test's starting point. Each user can only change their own.
 *
 * @param {Object} session The member's session, from loginAs().
 * @param {string} groupId
 * @param {string} status 'posts', 'mentions' or 'unsubscribed'.
 *
 * @returns {Promise<GroupSubscription>} The setting, as it is now.
 */
const setGroupSubscription = async function(session, groupId, status) {
    const response = await fetchEndpoint('PATCH', `/group/${encodeURIComponent(groupId)}/subscription`, {
        session: session,
        body: { status: status }
    })
    if ( ! response.ok ) {
        throw new Error(`Failed to set the subscription to Group(${groupId}) to '${status}': ${response.status} ${JSON.stringify(response.content)}`)
    }
    return response.content.entity
}

module.exports = {
    setGroupSubscription: setGroupSubscription
}
