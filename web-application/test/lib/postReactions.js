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
 * React to a post, for setting up a test, and return the reaction. Throws if
 * it's refused.
 *
 * @param {Object} session The reacting user's session.
 * @param {string} postId
 * @param {string} reaction 'like' or 'dislike'.
 *
 * @returns {Promise<PostReaction>}
 */
const addReaction = async function(session, postId, reaction) {
    const response = await postPostReactions(session, postId, { reaction: reaction })
    if ( ! response.ok ) {
        throw new Error(`Failed to react to Post(${postId}): ${response.status} ${JSON.stringify(response.content)}`)
    }
    return response.content.entity
}

/**
 * POST `body` to a post's reactions. Like the other requests below, returns
 * the raw response, without throwing on a refusal, so a test can assert on
 * its status.
 *
 * @param {Object} session From a login, or initialize() for none.
 * @param {string} postId
 * @param {Object} body `{ reaction }`, or something else to test.
 *
 * @returns {Promise<Object>} fetchEndpoint()'s `{ status, ok, content, raw }`.
 */
const postPostReactions = async function(session, postId, body) {
    return await fetchEndpoint('POST', `/post/${encodeURIComponent(postId)}/reactions`, { session: session, body: body })
}

/**
 * PATCH the session's user's reaction to a post with `body`.
 *
 * @param {Object} session From a login, or initialize() for none.
 * @param {string} postId
 * @param {Object} body `{ reaction }`, or something else to test.
 *
 * @returns {Promise<Object>} fetchEndpoint()'s `{ status, ok, content, raw }`.
 */
const patchPostReaction = async function(session, postId, body) {
    return await fetchEndpoint('PATCH', `/post/${encodeURIComponent(postId)}/reaction`, { session: session, body: body })
}

/**
 * DELETE the session's user's reaction to a post.
 *
 * @param {Object} session From a login, or initialize() for none.
 * @param {string} postId
 *
 * @returns {Promise<Object>} fetchEndpoint()'s `{ status, ok, content, raw }`.
 */
const deletePostReaction = async function(session, postId) {
    return await fetchEndpoint('DELETE', `/post/${encodeURIComponent(postId)}/reaction`, { session: session })
}

module.exports = {
    addReaction: addReaction,
    postPostReactions: postPostReactions,
    patchPostReaction: patchPostReaction,
    deletePostReaction: deletePostReaction
}
