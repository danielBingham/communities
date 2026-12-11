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
 * The body that flags a post, or a comment on one, for its group's
 * moderators, as `userId`. Tests that send something else start from it and
 * change what they need.
 *
 * @param {string} userId The flagging user's id.
 * @param {string} groupId The group the post is in.
 * @param {string} postId The post, or the post the comment is on.
 * @param {string|null} [postCommentId=null] The comment, to flag a comment
 * rather than the post.
 *
 * @returns {Object}
 */
const flagBody = function(userId, groupId, postId, postCommentId = null) {
    const body = {
        userId: userId,
        groupId: groupId,
        postId: postId,
        status: 'flagged'
    }
    if ( postCommentId !== null ) {
        body.postCommentId = postCommentId
    }
    return body
}

/**
 * The body that approves or rejects `moderation`, as `userId`, which the
 * client sends: the moderation's id, group and post (and comment), with the
 * new status and the reason.
 *
 * @param {string} userId The moderator's id.
 * @param {GroupModeration} moderation The moderation to decide.
 * @param {string} status 'approved' or 'rejected'.
 * @param {string} [reason=''] Why, for the author.
 *
 * @returns {Object}
 */
const moderationBody = function(userId, moderation, status, reason = '') {
    const body = {
        id: moderation.id,
        userId: userId,
        groupId: moderation.groupId,
        postId: moderation.postId,
        status: status,
        reason: reason
    }
    if ( moderation.postCommentId !== null && moderation.postCommentId !== undefined ) {
        body.postCommentId = moderation.postCommentId
    }
    return body
}

/**
 * POST `body` to a group's moderations, which flags a post or comment in it.
 * Returns the raw response, without throwing on a refusal, so a test can
 * assert on its status.
 *
 * @param {Object} session From loginAs(), or initialize() for none.
 * @param {string} groupId The group in the route.
 * @param {Object} body From flagBody(), or something else to test.
 *
 * @returns {Promise<Object>} fetchEndpoint()'s `{ status, ok, content, raw }`.
 */
const postGroupModerations = async function(session, groupId, body) {
    return await fetchEndpoint('POST', `/group/${encodeURIComponent(groupId)}/moderations`, { session: session, body: body })
}

/**
 * Fetch one of a group's moderations. Returns the raw response, without
 * throwing on a refusal, so a test can assert on its status.
 *
 * @param {Object} session From loginAs(), or initialize() for none.
 * @param {string} groupId The group in the route.
 * @param {string} id The moderation's id.
 *
 * @returns {Promise<Object>} fetchEndpoint()'s `{ status, ok, content, raw }`.
 */
const getGroupModeration = async function(session, groupId, id) {
    return await fetchEndpoint('GET', `/group/${encodeURIComponent(groupId)}/moderation/${encodeURIComponent(id)}`, { session: session })
}

/**
 * PATCH one of a group's moderations with `body`, which approves or rejects
 * it. Returns the raw response, without throwing on a refusal, so a test can
 * assert on its status.
 *
 * @param {Object} session From loginAs(), or initialize() for none.
 * @param {string} groupId The group in the route.
 * @param {string} id The moderation's id, in the route.
 * @param {Object} body From moderationBody(), or something else to test.
 *
 * @returns {Promise<Object>} fetchEndpoint()'s `{ status, ok, content, raw }`.
 */
const patchGroupModeration = async function(session, groupId, id, body) {
    return await fetchEndpoint('PATCH', `/group/${encodeURIComponent(groupId)}/moderation/${encodeURIComponent(id)}`, { session: session, body: body })
}

/**
 * DELETE one of a group's moderations, which the API doesn't allow. Returns
 * the raw response.
 *
 * @param {Object} session From loginAs(), or initialize() for none.
 * @param {string} groupId The group in the route.
 * @param {string} id The moderation's id.
 *
 * @returns {Promise<Object>} fetchEndpoint()'s `{ status, ok, content, raw }`.
 */
const deleteGroupModeration = async function(session, groupId, id) {
    return await fetchEndpoint('DELETE', `/group/${encodeURIComponent(groupId)}/moderation/${encodeURIComponent(id)}`, { session: session })
}

/**
 * Flag a post in a group, or a comment on one, for the group's moderators,
 * as the user `session` belongs to, and return the moderation. Throws if the
 * flag is refused: a post or comment can only be flagged once.
 *
 * @param {Object} session The flagging user's session, from loginAs().
 * @param {string} userId The flagging user's id.
 * @param {string} groupId The group the post is in.
 * @param {string} postId The post, or the post the comment is on.
 * @param {string|null} [postCommentId=null] The comment, to flag a comment
 * rather than the post.
 *
 * @returns {Promise<GroupModeration>}
 */
const flagForGroup = async function(session, userId, groupId, postId, postCommentId = null) {
    const body = flagBody(userId, groupId, postId, postCommentId)
    const response = await postGroupModerations(session, groupId, body)
    if ( ! response.ok ) {
        let flagged = `Post(${postId})`
        if ( postCommentId !== null ) {
            flagged = `Post(${postId})'s Comment(${postCommentId})`
        }
        throw new Error(`Failed to flag ${flagged} for Group(${groupId}): `
            + `${response.status} ${JSON.stringify(response.content)}`)
    }
    return response.content.entity
}

/**
 * Approve or reject a flagged post or comment, as one of its group's
 * moderators, and return the moderation as it is after. Throws if the
 * decision is refused.
 *
 * @param {Object} session The moderator's session, from loginAs().
 * @param {string} userId The moderator's id.
 * @param {GroupModeration} moderation The moderation to decide, from
 * flagForGroup().
 * @param {string} status 'approved' or 'rejected'.
 * @param {string} [reason=''] Why, for the author.
 *
 * @returns {Promise<GroupModeration>}
 */
const moderateForGroup = async function(session, userId, moderation, status, reason = '') {
    const response = await patchGroupModeration(session, moderation.groupId, moderation.id, moderationBody(userId, moderation, status, reason))
    if ( ! response.ok ) {
        throw new Error(`Failed to set GroupModeration(${moderation.id}) to '${status}': `
            + `${response.status} ${JSON.stringify(response.content)}`)
    }
    return response.content.entity
}

/**
 * Fetch one page of a group's moderations: its moderation queue. Returns the
 * raw response, without throwing on a refusal, so a test can assert on its
 * status.
 *
 * @param {Object} session From loginAs(), or initialize() for none.
 * @param {string} groupId
 * @param {Object} [query={}] The query parameters, as the client sends them:
 * `{ status: 'flagged', page: 2 }`. An array sends the parameter once for
 * each of its values, which the server reads as a list: `{ status: [
 * 'flagged', 'pending' ] }`.
 *
 * @returns {Promise<Object>} fetchEndpoint()'s `{ status, ok, content, raw }`.
 */
const getGroupModerations = async function(session, groupId, query = {}) {
    const search = new URLSearchParams()
    for (const key of Object.keys(query)) {
        const value = query[key]
        if ( Array.isArray(value) ) {
            for (const each of value) {
                search.append(key, each)
            }
        } else {
            search.append(key, value)
        }
    }

    let path = `/group/${encodeURIComponent(groupId)}/moderations`
    const queryString = search.toString()
    if ( queryString !== '' ) {
        path = `${path}?${queryString}`
    }

    return await fetchEndpoint('GET', path, { session: session })
}

module.exports = {
    flagBody: flagBody,
    moderationBody: moderationBody,
    postGroupModerations: postGroupModerations,
    getGroupModeration: getGroupModeration,
    patchGroupModeration: patchGroupModeration,
    deleteGroupModeration: deleteGroupModeration,
    flagForGroup: flagForGroup,
    moderateForGroup: moderateForGroup,
    getGroupModerations: getGroupModerations
}
