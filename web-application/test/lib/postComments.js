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
 * Comment on a post, for setting up a test, and return the comment. Throws if
 * it's refused.
 *
 * @param {Object} session The commenter's session.
 * @param {string} postId
 * @param {string} content
 *
 * @returns {Promise<PostComment>}
 */
const addComment = async function(session, postId, content) {
    const response = await postPostComments(session, postId, { content: content })
    if ( ! response.ok ) {
        throw new Error(`Failed to comment on Post(${postId}): ${response.status} ${JSON.stringify(response.content)}`)
    }
    return response.content.entity
}

/**
 * GET a post's comments. Like the other requests below, returns the raw
 * response, without throwing on a refusal, so a test can assert on its
 * status.
 *
 * @param {Object} session From a login, or initialize() for none.
 * @param {string} postId
 *
 * @returns {Promise<Object>} fetchEndpoint()'s `{ status, ok, content, raw }`.
 */
const getPostComments = async function(session, postId) {
    return await fetchEndpoint('GET', `/post/${encodeURIComponent(postId)}/comments`, { session: session })
}

/**
 * POST `body` to a post's comments.
 *
 * @param {Object} session From a login, or initialize() for none.
 * @param {string} postId
 * @param {Object} [body] `{ content }`, or something else to test. Left out,
 * the request has no body.
 *
 * @returns {Promise<Object>} fetchEndpoint()'s `{ status, ok, content, raw }`.
 */
const postPostComments = async function(session, postId, body) {
    return await fetchEndpoint('POST', `/post/${encodeURIComponent(postId)}/comments`, { session: session, body: body })
}

/**
 * GET one comment.
 *
 * @param {Object} session From a login, or initialize() for none.
 * @param {string} postId The post in the route.
 * @param {string} commentId
 *
 * @returns {Promise<Object>} fetchEndpoint()'s `{ status, ok, content, raw }`.
 */
const getPostComment = async function(session, postId, commentId) {
    return await fetchEndpoint('GET', `/post/${encodeURIComponent(postId)}/comment/${encodeURIComponent(commentId)}`, { session: session })
}

/**
 * PATCH a comment with `body`.
 *
 * @param {Object} session From a login, or initialize() for none.
 * @param {string} postId The post in the route.
 * @param {string} commentId The comment in the route.
 * @param {Object} [body] `{ id, content }`, where the server needs `id` to
 * match `commentId`, or something else to test. Left out, the request has no
 * body.
 *
 * @returns {Promise<Object>} fetchEndpoint()'s `{ status, ok, content, raw }`.
 */
const patchPostComment = async function(session, postId, commentId, body) {
    return await fetchEndpoint('PATCH', `/post/${encodeURIComponent(postId)}/comment/${encodeURIComponent(commentId)}`, { session: session, body: body })
}

/**
 * DELETE a comment.
 *
 * @param {Object} session From a login, or initialize() for none.
 * @param {string} postId The post in the route.
 * @param {string} commentId
 *
 * @returns {Promise<Object>} fetchEndpoint()'s `{ status, ok, content, raw }`.
 */
const deletePostComment = async function(session, postId, commentId) {
    return await fetchEndpoint('DELETE', `/post/${encodeURIComponent(postId)}/comment/${encodeURIComponent(commentId)}`, { session: session })
}

module.exports = {
    addComment: addComment,
    getPostComments: getPostComments,
    postPostComments: postPostComments,
    getPostComment: getPostComment,
    patchPostComment: patchPostComment,
    deletePostComment: deletePostComment
}
