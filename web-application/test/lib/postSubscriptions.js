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
 * Subscribe the logged in user to a post they can see, so they're notified of
 * comments on it.
 *
 * @param {Object} session The user's session, from loginAs().
 * @param {string} userId The user's id.
 * @param {string} postId
 *
 * @returns {Promise<PostSubscription>}
 */
const subscribeToPost = async function(session, userId, postId) {
    const response = await fetchEndpoint('POST', `/post/${encodeURIComponent(postId)}/subscriptions`, {
        session: session,
        body: { postId: postId, userId: userId }
    })
    if ( ! response.ok ) {
        throw new Error(`Failed to subscribe User(${userId}) to Post(${postId}): ${response.status} ${JSON.stringify(response.content)}`)
    }
    return response.content.entity
}

module.exports = {
    subscribeToPost: subscribeToPost
}
