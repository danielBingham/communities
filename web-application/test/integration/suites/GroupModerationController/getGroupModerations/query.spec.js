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

const { describe, it, before, after } = require('node:test')
const assert = require('node:assert/strict')
const crypto = require('node:crypto')

const { logout, loginAs } = require('../../../../lib/authentication')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../../lib/testUsers')
const {
    createGroup,
    deleteGroup,
    patchGroup,
    addConfirmedMember,
    setGroupMemberRole
} = require('../../../../lib/groups')
const { createGroupPost } = require('../../../../lib/posts')
const { addComment } = require('../../../../lib/postComments')
const { flagForGroup, moderateForGroup, getGroupModerations } = require('../../../../lib/groupModerations')
const { flagForSite, moderateForSite } = require('../../../../lib/siteModerations')

// The users these tests log in as, or act on.
before(async function() {
    await createSuiteUsers({
        'user1': { name: 'Test User1' },
        'user2': { name: 'Test User2' },
        'user3': { name: 'Test User3' },
        'user7': { name: 'Test User7' },
        'user-site-moderator': { name: 'Test User Site Moderator', siteRole: 'moderator' }
    })
})

after(async function() {
    await deleteSuiteUsers()
})

// ============================================================================
// What a group's moderation queue lists: its filters, its order, what it
// leaves out and the relations it returns. Who may list it is in
// permissions.spec.js, and its paging in paging.spec.js.
//
// The group is Open, with User1 as its admin, User2 as its moderator, who
// lists the queue, and User3 as a member, who writes the posts and comments
// User7 flags. Its moderations, oldest first:
//
//   flagged          a post, flagged.
//   approved         a post, flagged and approved.
//   rejected         a post, flagged and rejected.
//   commentedPost    a post, flagged, ...
//   comment          ... and a comment on it, flagged.
//   pending          a post held for approval, while the group needed it.
//   siteApproved     a post flagged for the group and the site, which the
//                    site's moderators kept.
//   siteRejected     a post flagged for the group and the site, which the
//                    site's moderators removed.
//   siteRejectedComment
//                    a comment flagged for the group and the site, which
//                    the site's moderators removed.
//
// A second group of User1's, which User2 moderates too, has a flag of its
// own.
// ============================================================================

describe('GET /group/:groupId/moderations', function() {

    let admin = null
    let moderator = null
    let author = null
    let flagger = null
    let siteModerator = null

    let group = null
    let otherGroup = null

    // The group's moderations, by the names above.
    const moderations = {}

    before(async function() {
        admin = await loginAs('user1')
        moderator = await loginAs('user2')
        author = await loginAs('user3')
        flagger = await loginAs('user7')
        siteModerator = await loginAs('user-site-moderator')

        group = await createGroup(admin.session, { type: 'open' })
        otherGroup = await createGroup(admin.session, { type: 'open' })
        for (const each of [ group, otherGroup ]) {
            await addConfirmedMember(admin.session, moderator.session, each.id, moderator.user.id)
            await setGroupMemberRole(admin.session, each.id, moderator.user.id, 'moderator')
            await addConfirmedMember(admin.session, author.session, each.id, author.user.id)
        }

        /**
         * Make a post of User3's in the group, and flag it as User7.
         *
         * @param {string} content
         *
         * @returns {Promise<GroupModeration>}
         */
        const flagPost = async function(content) {
            const post = await createGroupPost(author.session, author.user.id, group.id, 'open', { content: content })
            return await flagForGroup(flagger.session, flagger.user.id, group.id, post.id)
        }

        moderations.flagged = await flagPost('A flagged post.')
        const flagToApprove = await flagPost('An approved post.')
        moderations.approved = await moderateForGroup(moderator.session, moderator.user.id, flagToApprove, 'approved')
        const flagToReject = await flagPost('A rejected post.')
        moderations.rejected = await moderateForGroup(moderator.session, moderator.user.id, flagToReject, 'rejected')

        moderations.commentedPost = await flagPost('A flagged post with a flagged comment.')
        const comment = await addComment(author.session, moderations.commentedPost.postId, 'A flagged comment.')
        moderations.comment = await flagForGroup(flagger.session, flagger.user.id, group.id, moderations.commentedPost.postId, comment.id)

        // While the group needs approval, User3's post is held.
        let response = await patchGroup(admin.session, group.id, { id: group.id, postPermissions: 'approval' })
        assert.equal(response.ok, true, `Couldn't make the group need approval: ${JSON.stringify(response.content)}`)
        const held = await createGroupPost(author.session, author.user.id, group.id, 'open', { content: 'A post held for approval.' })
        moderations.pending = { id: held.groupModerationId, postId: held.id }
        response = await patchGroup(admin.session, group.id, { id: group.id, postPermissions: 'anyone' })
        assert.equal(response.ok, true, `Couldn't open the group again: ${JSON.stringify(response.content)}`)

        // What the site's moderators decided: a post they kept...
        moderations.siteApproved = await flagPost('A post the site kept.')
        const keptPostId = moderations.siteApproved.postId
        const keptSiteFlag = await flagForSite(flagger.session, flagger.user.id, keptPostId)
        await moderateForSite(siteModerator.session, siteModerator.user.id, keptSiteFlag, 'approved')

        // ...a post they removed...
        moderations.siteRejected = await flagPost('A post the site removed.')
        const removedPostId = moderations.siteRejected.postId
        const removedPostSiteFlag = await flagForSite(flagger.session, flagger.user.id, removedPostId)
        await moderateForSite(siteModerator.session, siteModerator.user.id, removedPostSiteFlag, 'rejected')

        // ...and a comment they removed, on the first flagged post.
        const commentedPostId = moderations.flagged.postId
        const removedComment = await addComment(author.session, commentedPostId, 'A comment the site removed.')
        moderations.siteRejectedComment = await flagForGroup(flagger.session, flagger.user.id, group.id, commentedPostId, removedComment.id)
        const removedCommentSiteFlag = await flagForSite(flagger.session, flagger.user.id, commentedPostId, removedComment.id)
        await moderateForSite(siteModerator.session, siteModerator.user.id, removedCommentSiteFlag, 'rejected')

        const otherPost = await createGroupPost(author.session, author.user.id, otherGroup.id, 'open', { content: 'A post in another group.' })
        await flagForGroup(flagger.session, flagger.user.id, otherGroup.id, otherPost.id)
    })

    after(async function() {
        for (const each of [ group, otherGroup ]) {
            if ( each ) await deleteGroup(admin.session, each.id)
        }
        for (const user of [ admin, moderator, author, flagger, siteModerator ]) {
            if ( user ) await logout(user.session)
        }
    })

    /**
     * List the group's moderation queue as User2, with `query`, and get the
     * ids it lists, in its order.
     *
     * @param {Object} [query] The queue's query parameters.
     *
     * @returns {Promise<string[]>}
     */
    const listIds = async function(query = {}) {
        const response = await getGroupModerations(moderator.session, group.id, query)
        assert.equal(response.status, 200, `GET /group/:groupId/moderations failed: ${JSON.stringify(response.content)}`)
        assert.equal(Number(response.content.meta.count), response.content.list.length, `Expected the count to match the list.`)
        return response.content.list
    }

    /**
     * The ids of the moderations named.
     *
     * @param {...string} names
     *
     * @returns {string[]}
     */
    const ids = function(...names) {
        return names.map((name) => moderations[name].id)
    }

    /**
     * Assert that `response` is a 400, with an error of `type` among its
     * errors.
     *
     * @param {Object} response From getGroupModerations().
     * @param {string} type
     *
     * @returns {void}
     */
    const assertInvalid = function(response, type) {
        assert.equal(response.status, 400, JSON.stringify(response.content))
        assert.equal(response.content?.error?.type, 'invalid')

        const errors = response.content?.error?.all ?? []
        const types = errors.map((error) => error.type)
        assert.ok(types.includes(type), `Expected a '${type}' error, got ${JSON.stringify(types)}`)
    }

    it(`Should return 400 when the groupId isn't a uuid`, async function() {
        const response = await getGroupModerations(moderator.session, 'not-a-uuid')

        assertInvalid(response, 'groupId:invalid')
    })

    it(`Should return 404 when the group doesn't exist`, async function() {
        const response = await getGroupModerations(moderator.session, crypto.randomUUID())

        assert.equal(response.status, 404, JSON.stringify(response.content))
        assert.equal(response.content?.error?.type, 'not-found')
    })

    it(`Should return 400 for a status that isn't a moderation's`, async function() {
        const response = await getGroupModerations(moderator.session, group.id, { status: 'removed' })

        assertInvalid(response, 'status:invalid')
    })

    it(`Should return 400 when any of the statuses isn't a moderation's`, async function() {
        const response = await getGroupModerations(moderator.session, group.id, { status: [ 'flagged', 'removed' ] })

        assertInvalid(response, 'status:invalid')
    })

    it(`Should return 400 when the postId isn't a uuid`, async function() {
        const response = await getGroupModerations(moderator.session, group.id, { postId: 'not-a-uuid' })

        assertInvalid(response, 'postId:invalid')
    })

    it(`Should return 400 when the postCommentId isn't a uuid`, async function() {
        const response = await getGroupModerations(moderator.session, group.id, { postCommentId: 'not-a-uuid' })

        assertInvalid(response, 'postCommentId:invalid')
    })

    it(`Should list every moderation in the group, oldest first, whatever its status`, async function() {
        assert.deepEqual(await listIds(), ids('flagged', 'approved', 'rejected', 'commentedPost', 'comment', 'pending', 'siteApproved'))
    })

    it(`Should only list the moderations with the status asked for`, async function() {
        assert.deepEqual(await listIds({ status: 'approved' }), ids('approved'))
        assert.deepEqual(await listIds({ status: 'rejected' }), ids('rejected'))
        assert.deepEqual(await listIds({ status: 'pending' }), ids('pending'))
    })

    it(`Should list the moderations with any of the statuses asked for`, async function() {
        // What the moderation queue asks for: what still waits on a decision.
        assert.deepEqual(await listIds({ status: [ 'flagged', 'pending' ] }),
            ids('flagged', 'commentedPost', 'comment', 'pending', 'siteApproved'))
    })

    it(`Should list a post's moderations, and its comments', by postId`, async function() {
        assert.deepEqual(await listIds({ postId: moderations.commentedPost.postId }), ids('commentedPost', 'comment'))
    })

    it(`Should list a comment's moderation by postCommentId`, async function() {
        assert.deepEqual(await listIds({ postCommentId: moderations.comment.postCommentId }), ids('comment'))
    })

    it(`Should leave out what the site's moderators removed, and keep what they approved`, async function() {
        const listed = await listIds()

        assert.equal(listed.includes(moderations.siteRejected.id), false, `Expected the post the site removed to be left out.`)
        assert.equal(listed.includes(moderations.siteRejectedComment.id), false, `Expected the comment the site removed to be left out.`)
        assert.ok(listed.includes(moderations.siteApproved.id), `Expected the post the site kept to be listed.`)
    })

    it(`Should return the posts, comments and their authors as relations`, async function() {
        const response = await getGroupModerations(moderator.session, group.id, { postId: moderations.commentedPost.postId })

        assert.equal(response.status, 200, JSON.stringify(response.content))
        assert.ok(response.content.relations?.posts?.[moderations.commentedPost.postId], `Expected the post in the relations.`)
        assert.ok(response.content.relations?.postComments?.[moderations.comment.postCommentId], `Expected the comment in the relations.`)
        assert.ok(response.content.relations?.users?.[author.user.id], `Expected their author in the relations.`)
    })
})
