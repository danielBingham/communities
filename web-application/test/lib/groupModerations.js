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
    const body = {
        userId: userId,
        groupId: groupId,
        postId: postId,
        status: 'flagged'
    }
    if ( postCommentId !== null ) {
        body.postCommentId = postCommentId
    }

    const response = await fetchEndpoint('POST', `/group/${encodeURIComponent(groupId)}/moderations`, { session: session, body: body })
    if ( ! response.ok ) {
        throw new Error(`Failed to flag Post(${postId})${postCommentId ? `'s Comment(${postCommentId})` : ''} for `
            + `Group(${groupId}): ${response.status} ${JSON.stringify(response.content)}`)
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

    const response = await fetchEndpoint('PATCH', `/group/${encodeURIComponent(moderation.groupId)}/moderation/${encodeURIComponent(moderation.id)}`,
        { session: session, body: body })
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
 * @param {Object} session From loginAs().
 * @param {string} groupId
 * @param {Object} [query={}] The query parameters, as the client sends them:
 * `{ status: 'flagged', page: 2 }`.
 *
 * @returns {Promise<Object>} fetchEndpoint()'s `{ status, ok, content, raw }`.
 */
const getGroupModerations = async function(session, groupId, query = {}) {
    const search = new URLSearchParams(query).toString()
    return await fetchEndpoint('GET', `/group/${encodeURIComponent(groupId)}/moderations${search ? `?${search}` : ''}`, { session: session })
}

module.exports = {
    flagForGroup: flagForGroup,
    moderateForGroup: moderateForGroup,
    getGroupModerations: getGroupModerations
}
