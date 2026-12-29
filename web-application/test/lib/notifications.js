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

const { setTimeout: sleep } = require('node:timers/promises')

const { fetchEndpoint } = require('./fetchEndpoint')

// How long to wait for a notification, and how often to look. The worker
// makes them after the request that causes them has been answered.
const TIMEOUT = 10000
const INTERVAL = 200

/**
 * Get the logged in user's notifications, newest first.
 *
 * @param {Object} session The user's session.
 *
 * @returns {Promise<Notification[]>}
 */
const getNotifications = async function(session) {
    const response = await fetchEndpoint('GET', '/notifications', { session: session })
    if ( ! response.ok ) {
        throw new Error(`Failed to get the notifications: ${response.status} ${JSON.stringify(response.content)}`)
    }
    return response.content.list.map((id) => response.content.dictionary[id])
}

/**
 * Get the logged in user's notifications that link to `text`: an entity's id,
 * say, such as a comment's.
 *
 * @param {Object} session The user's session.
 * @param {string} text
 *
 * @returns {Promise<Notification[]>}
 */
const getNotificationsLinkingTo = async function(session, text) {
    const notifications = await getNotifications(session)
    return notifications.filter((notification) => notification.path.includes(text))
}

/**
 * Wait for the logged in user to have a notification that links to `text`,
 * and return the ones they have. Throws if none comes.
 *
 * To check that someone is NOT notified, wait for someone who's notified
 * after them, then look with getNotificationsLinkingTo().
 *
 * @param {Object} session The user's session.
 * @param {string} text
 *
 * @returns {Promise<Notification[]>}
 */
const waitForNotificationLinkingTo = async function(session, text) {
    const deadline = Date.now() + TIMEOUT
    while ( Date.now() < deadline ) {
        const notifications = await getNotificationsLinkingTo(session, text)
        if ( notifications.length > 0 ) {
            return notifications
        }
        await sleep(INTERVAL)
    }
    throw new Error(`No notification linking to '${text}' came within ${TIMEOUT / 1000} seconds. Is the worker running?`)
}

module.exports = {
    getNotifications: getNotifications,
    getNotificationsLinkingTo: getNotificationsLinkingTo,
    waitForNotificationLinkingTo: waitForNotificationLinkingTo
}
