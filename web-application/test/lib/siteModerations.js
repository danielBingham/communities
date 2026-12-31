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
 * POST `body` to the site's moderations, which flags something for its
 * moderators. Returns the raw response, without throwing on a refusal, so a
 * test can assert on its status.
 *
 * @param {Object} session From loginAs(), or initialize() for none.
 * @param {Object} body `{ userId, status: 'flagged' }` and what's flagged
 * (`{ postId }`), or something else to test.
 *
 * @returns {Promise<Object>} fetchEndpoint()'s `{ status, ok, content, raw }`.
 */
const postSiteModerations = async function(session, body) {
    return await fetchEndpoint('POST', '/admin/moderations', { session: session, body: body })
}

/**
 * Fetch one site moderation, which anyone who can view what was flagged can
 * do. Returns the raw response, without throwing on a refusal, so a test can
 * assert on its status.
 *
 * @param {Object} session From loginAs(), or initialize() for none.
 * @param {string} id The moderation's id.
 *
 * @returns {Promise<Object>} fetchEndpoint()'s `{ status, ok, content, raw }`.
 */
const getSiteModeration = async function(session, id) {
    return await fetchEndpoint('GET', `/admin/moderation/${encodeURIComponent(id)}`, { session: session })
}

/**
 * Flag a post, or a comment on one, for the site's moderators, as the user
 * `session` belongs to, and return the moderation. Throws if the flag is
 * refused.
 *
 * @param {Object} session The flagging user's session, from loginAs().
 * @param {string} userId The flagging user's id.
 * @param {string} postId The post, or the post the comment is on.
 * @param {string|null} [postCommentId=null] The comment, to flag a comment
 * rather than the post.
 *
 * @returns {Promise<SiteModeration>}
 */
const flagForSite = async function(session, userId, postId, postCommentId = null) {
    const body = {
        userId: userId,
        status: 'flagged',
        postId: postId
    }
    if ( postCommentId !== null ) {
        body.postCommentId = postCommentId
    }

    const response = await postSiteModerations(session, body)
    if ( ! response.ok ) {
        let flagged = `Post(${postId})`
        if ( postCommentId !== null ) {
            flagged = `Post(${postId})'s Comment(${postCommentId})`
        }
        throw new Error(`Failed to flag ${flagged} for the site: `
            + `${response.status} ${JSON.stringify(response.content)}`)
    }
    return response.content.entity
}

/**
 * Flag a user's profile for the site's moderators, as the user `session`
 * belongs to, and return the moderation. Throws if the flag is refused.
 *
 * @param {Object} session The flagging user's session, from loginAs().
 * @param {string} userId The flagging user's id.
 * @param {string} userProfileId The id of the user whose profile it is.
 *
 * @returns {Promise<SiteModeration>}
 */
const flagProfileForSite = async function(session, userId, userProfileId) {
    const response = await postSiteModerations(session, {
        userId: userId,
        status: 'flagged',
        userProfileId: userProfileId
    })
    if ( ! response.ok ) {
        throw new Error(`Failed to flag User(${userProfileId})'s profile for the site: `
            + `${response.status} ${JSON.stringify(response.content)}`)
    }
    return response.content.entity
}

/**
 * Flag a group for the site's moderators, as the user `session` belongs to,
 * and return the moderation. Throws if the flag is refused.
 *
 * @param {Object} session The flagging user's session, from loginAs().
 * @param {string} userId The flagging user's id.
 * @param {string} groupId The group's id.
 *
 * @returns {Promise<SiteModeration>}
 */
const flagGroupForSite = async function(session, userId, groupId) {
    const response = await postSiteModerations(session, {
        userId: userId,
        status: 'flagged',
        groupId: groupId
    })
    if ( ! response.ok ) {
        throw new Error(`Failed to flag Group(${groupId}) for the site: `
            + `${response.status} ${JSON.stringify(response.content)}`)
    }
    return response.content.entity
}

/**
 * Approve or reject a site moderation, as a site moderator, and return the
 * moderation as it is after. Throws if the decision is refused.
 *
 * @param {Object} session A site moderator's session, from loginAs().
 * @param {string} userId The site moderator's id.
 * @param {SiteModeration} moderation From flagForSite(), flagProfileForSite()
 * or flagGroupForSite().
 * @param {string} status 'approved' or 'rejected'.
 * @param {string} [reason=''] Why, for the author.
 *
 * @returns {Promise<SiteModeration>}
 */
const moderateForSite = async function(session, userId, moderation, status, reason = '') {
    const body = {
        id: moderation.id,
        userId: userId,
        status: status,
        reason: reason
    }

    const response = await fetchEndpoint('PATCH', `/admin/moderation/${encodeURIComponent(moderation.id)}`, { session: session, body: body })
    if ( ! response.ok ) {
        throw new Error(`Failed to set SiteModeration(${moderation.id}) to '${status}': `
            + `${response.status} ${JSON.stringify(response.content)}`)
    }
    return response.content.entity
}

module.exports = {
    postSiteModerations: postSiteModerations,
    getSiteModeration: getSiteModeration,
    flagForSite: flagForSite,
    flagProfileForSite: flagProfileForSite,
    flagGroupForSite: flagGroupForSite,
    moderateForSite: moderateForSite
}
