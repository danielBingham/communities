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

const { initialize, logout, loginAs } = require('../../../../lib/authentication')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../../lib/testUsers')
const { fetchEndpoint } = require('../../../../lib/fetchEndpoint')
const {
    createGroup,
    deleteGroup,
    getGroup,
    addConfirmedMember,
    setGroupMemberRole
} = require('../../../../lib/groups')
const { createGroupPost, getPost } = require('../../../../lib/posts')
const { addComment } = require('../../../../lib/postComments')
const {
    flagForGroup,
    moderationBody,
    getGroupModeration,
    patchGroupModeration
} = require('../../../../lib/groupModerations')
const { isFeatureEnabled } = require('../../../../lib/system')

// The users these tests log in as, or act on.
before(async function() {
    await createSuiteUsers({
        'user1': { name: 'Test User1' },
        'user2': { name: 'Test User2' },
        'user3': { name: 'Test User3' },
        'user7': { name: 'Test User7' }
    })
})

after(async function() {
    await deleteSuiteUsers()
})

// A group counts its posts, and the posts held for approval it approves,
// with this feature.
const ACTIVE_GROUPS_FEATURE = 'feat-484-find-active-groups'

// ============================================================================
// Approving and rejecting a group's flagged posts and comments, and the
// posts it holds for approval: what PATCH /group/:groupId/moderation/:id
// takes, what it refuses, and what a decision changes. Who may decide in
// each kind of group is in permissions.spec.js.
//
// The group is Open, with User1 as its admin, User2 as its moderator, who
// decides, and User3 as a member, who writes the posts and comments User7
// flags. User7, a member of nothing, reads the group's feed. User2 moderates
// a second group of User1's too, and a third, which holds posts for
// approval.
//
// The PATCH answers 201, as patchPost, patchGroup and patchGroupMember do.
// ============================================================================

describe('PATCH /group/:groupId/moderation/:id', function() {

    let admin = null
    let moderator = null
    let author = null
    let flagger = null

    let group = null
    let otherGroup = null
    let approvalGroup = null

    before(async function() {
        admin = await loginAs('user1')
        moderator = await loginAs('user2')
        author = await loginAs('user3')
        flagger = await loginAs('user7')

        group = await createGroup(admin.session, { type: 'open' })
        otherGroup = await createGroup(admin.session, { type: 'open' })
        approvalGroup = await createGroup(admin.session, { type: 'open', postPermissions: 'approval' })
        for (const each of [ group, otherGroup, approvalGroup ]) {
            await addConfirmedMember(admin.session, moderator.session, each.id, moderator.user.id)
            await setGroupMemberRole(admin.session, each.id, moderator.user.id, 'moderator')
            await addConfirmedMember(admin.session, author.session, each.id, author.user.id)
        }
    })

    after(async function() {
        for (const each of [ group, otherGroup, approvalGroup ]) {
            if ( each ) await deleteGroup(admin.session, each.id)
        }
        for (const user of [ admin, moderator, author, flagger ]) {
            if ( user ) await logout(user.session)
        }
    })

    /**
     * Make a post of User3's in `inGroup`, and flag it as User7, for a test
     * to decide.
     *
     * @param {Group} [inGroup] The group, by default the test group.
     *
     * @returns {Promise<GroupModeration>}
     */
    const createFlaggedPost = async function(inGroup = group) {
        const post = await createGroupPost(author.session, author.user.id, inGroup.id, 'open', { content: 'A flagged post.' })
        return await flagForGroup(flagger.session, flagger.user.id, inGroup.id, post.id)
    }

    /**
     * Get whether `postId` is on `inGroup`'s feed, as `user` sees it.
     *
     * @param {Object} user As loginAs() returns them.
     * @param {string} postId
     * @param {Group} [inGroup] The group, by default the test group.
     *
     * @returns {Promise<boolean>}
     */
    const isOnFeed = async function(user, postId, inGroup = group) {
        const path = `/posts?groupId=${encodeURIComponent(inGroup.id)}`
        const response = await fetchEndpoint('GET', path, { session: user.session })
        assert.equal(response.status, 200, `GET /posts?groupId failed: ${JSON.stringify(response.content)}`)

        const feedIds = response.content.list
        return feedIds.includes(postId)
    }

    /**
     * Decide `moderation`, as User2.
     *
     * @param {GroupModeration} moderation
     * @param {string} status 'approved' or 'rejected'.
     * @param {string} [reason]
     *
     * @returns {Promise<Object>} The raw response.
     */
    const decide = async function(moderation, status, reason) {
        return await patchGroupModeration(moderator.session, moderation.groupId, moderation.id,
            moderationBody(moderator.user.id, moderation, status, reason))
    }

    /**
     * Assert that `moderation` still has `status`, read again.
     *
     * @param {GroupModeration} moderation
     * @param {string} status
     *
     * @returns {Promise<void>}
     */
    const assertStatus = async function(moderation, status) {
        const read = await getGroupModeration(admin.session, moderation.groupId, moderation.id)
        assert.equal(read.content?.entity?.status, status, `Expected GroupModeration(${moderation.id}) to be '${status}'.`)
    }

    /**
     * Assert that `response` is a 400 for an invalid request, with an error
     * of `type` among its errors.
     *
     * @param {Object} response
     * @param {string} type 'groupId:invalid', 'id:invalid', ...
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

    it(`Should reject an unauthenticated request`, async function() {
        const session = await initialize()
        const moderation = await createFlaggedPost()

        const response = await patchGroupModeration(session, group.id, moderation.id, moderationBody(moderator.user.id, moderation, 'rejected'))

        assert.equal(response.status, 401)
        assert.equal(response.content?.error?.type, 'not-authenticated')
        await assertStatus(moderation, 'flagged')
    })

    it(`Should return 400 when the groupId isn't a uuid`, async function() {
        const moderation = await createFlaggedPost()
        const body = moderationBody(moderator.user.id, moderation, 'rejected')

        const response = await patchGroupModeration(moderator.session, 'not-a-uuid', moderation.id, body)

        assertInvalid(response, 'groupId:invalid')
        await assertStatus(moderation, 'flagged')
    })

    it(`Should return 400 when the id isn't a uuid`, async function() {
        const moderation = await createFlaggedPost()
        const body = moderationBody(moderator.user.id, moderation, 'rejected')

        const response = await patchGroupModeration(moderator.session, group.id, 'not-a-uuid', body)

        assertInvalid(response, 'id:invalid')
        await assertStatus(moderation, 'flagged')
    })

    it(`Should return 404 when the group doesn't exist`, async function() {
        const moderation = await createFlaggedPost()

        const response = await patchGroupModeration(moderator.session, crypto.randomUUID(), moderation.id, moderationBody(moderator.user.id, moderation, 'rejected'))

        assert.equal(response.status, 404, JSON.stringify(response.content))
        assert.equal(response.content?.error?.type, 'not-found')
        await assertStatus(moderation, 'flagged')
    })

    it(`Should return 404 when the moderation doesn't exist`, async function() {
        const moderation = await createFlaggedPost()
        const id = crypto.randomUUID()

        const response = await patchGroupModeration(moderator.session, group.id, id, { ...moderationBody(moderator.user.id, moderation, 'rejected'), id: id })

        assert.equal(response.status, 404, JSON.stringify(response.content))
        assert.equal(response.content?.error?.type, 'not-found')
    })

    it(`Should return 400 when the body's id isn't the route's`, async function() {
        const moderation = await createFlaggedPost()
        const other = await createFlaggedPost()

        const response = await patchGroupModeration(moderator.session, group.id, moderation.id, moderationBody(moderator.user.id, other, 'rejected'))

        assert.equal(response.status, 400, JSON.stringify(response.content))
        assert.equal(response.content?.error?.type, 'invalid')
        await assertStatus(moderation, 'flagged')
        await assertStatus(other, 'flagged')
    })

    it(`Should return 403 when deciding as someone else`, async function() {
        const moderation = await createFlaggedPost()

        const response = await patchGroupModeration(moderator.session, group.id, moderation.id, moderationBody(admin.user.id, moderation, 'rejected'))

        assert.equal(response.status, 403, JSON.stringify(response.content))
        assert.equal(response.content?.error?.type, 'not-authorized')
        await assertStatus(moderation, 'flagged')
    })

    it(`Should return 403 for another group's moderation, even to a moderator of both`, async function() {
        const moderation = await createFlaggedPost(otherGroup)

        const response = await patchGroupModeration(moderator.session, group.id, moderation.id,
            { ...moderationBody(moderator.user.id, moderation, 'rejected'), groupId: group.id })

        assert.equal(response.status, 403, JSON.stringify(response.content))
        assert.equal(response.content?.error?.type, 'not-authorized')
        await assertStatus(moderation, 'flagged')
    })

    it(`Should return 403 when the body's post isn't in the group`, async function() {
        const moderation = await createFlaggedPost()
        const elsewhere = await createGroupPost(author.session, author.user.id, otherGroup.id, 'open', { content: 'A post in another group.' })

        const response = await patchGroupModeration(moderator.session, group.id, moderation.id,
            { ...moderationBody(moderator.user.id, moderation, 'rejected'), postId: elsewhere.id })

        assert.equal(response.status, 403, JSON.stringify(response.content))
        assert.equal(response.content?.error?.type, 'not-authorized')
        await assertStatus(moderation, 'flagged')
    })

    it(`Should return 400 for a status that isn't a decision`, async function() {
        const moderation = await createFlaggedPost()

        for (const status of [ 'pending', 'removed' ]) {
            const response = await decide(moderation, status)

            assertInvalid(response, 'status:invalid')
        }
        await assertStatus(moderation, 'flagged')
    })

    it(`Should approve a flagged post, which stays in the group`, async function() {
        const moderation = await createFlaggedPost()

        const response = await decide(moderation, 'approved', 'It follows the rules.')

        assert.equal(response.status, 201, JSON.stringify(response.content))
        assert.equal(response.content.entity.id, moderation.id)
        assert.equal(response.content.entity.status, 'approved')
        assert.equal(response.content.entity.reason, 'It follows the rules.')
        assert.equal(response.content.relations?.posts?.[moderation.postId]?.groupModerationId, moderation.id,
            `Expected the post in the relations: ${JSON.stringify(response.content.relations)}`)

        await assertStatus(moderation, 'approved')
        assert.equal(await isOnFeed(flagger, moderation.postId), true, `Expected the post on the group's feed.`)
    })

    it(`Should reject a flagged post, which leaves the group's feed for everyone but its author`, async function() {
        const moderation = await createFlaggedPost()
        assert.equal(await isOnFeed(flagger, moderation.postId), true, `Expected the post on the group's feed before.`)

        const response = await decide(moderation, 'rejected', 'Against the rules.')

        assert.equal(response.status, 201, JSON.stringify(response.content))
        assert.equal(response.content.entity.status, 'rejected')
        assert.equal(response.content.entity.reason, 'Against the rules.')
        await assertStatus(moderation, 'rejected')

        assert.equal(await isOnFeed(flagger, moderation.postId), false, `Expected the post gone from User7's feed.`)
        assert.equal(await isOnFeed(moderator, moderation.postId), false, `Expected the post gone from User2's feed.`)
        assert.equal(await isOnFeed(author, moderation.postId), true, `Expected the post on its author's feed.`)

        // Its link still opens it, for the client to say it was removed.
        const read = await getPost(flagger.session, moderation.postId)
        assert.equal(read.status, 200)
        assert.equal(read.content?.entity?.groupModerationId, moderation.id)
    })

    it(`Should reverse a decision`, async function() {
        const moderation = await createFlaggedPost()
        const rejection = await decide(moderation, 'rejected', 'Against the rules.')
        assert.equal(rejection.status, 201, JSON.stringify(rejection.content))
        assert.equal(await isOnFeed(flagger, moderation.postId), false, `Expected the post gone from the group's feed.`)

        const response = await decide(moderation, 'approved', 'On second thought, it follows them.')

        assert.equal(response.status, 201, JSON.stringify(response.content))
        assert.equal(response.content.entity.status, 'approved')
        assert.equal(await isOnFeed(flagger, moderation.postId), true, `Expected the post back on the group's feed.`)
    })

    it(`Should approve a post held for approval, which joins the group's feed`, async function(t) {
        const countsPosts = await isFeatureEnabled(ACTIVE_GROUPS_FEATURE)
        const before = await getGroup(admin.session, approvalGroup.id)

        const post = await createGroupPost(author.session, author.user.id, approvalGroup.id, 'open', { content: 'A post held for approval.' })
        assert.notEqual(post.groupModerationId, null, `Expected the post to be held.`)
        const held = await getGroupModeration(moderator.session, approvalGroup.id, post.groupModerationId)
        assert.equal(held.content?.entity?.status, 'pending')
        assert.equal(await isOnFeed(flagger, post.id, approvalGroup), false, `Expected the held post off the group's feed.`)

        const response = await decide(held.content.entity, 'approved')

        assert.equal(response.status, 201, JSON.stringify(response.content))
        assert.equal(response.content.entity.status, 'approved')
        assert.equal(await isOnFeed(flagger, post.id, approvalGroup), true, `Expected the post on the group's feed.`)

        if ( countsPosts ) {
            const after = await getGroup(admin.session, approvalGroup.id)
            assert.equal(after.content?.entity?.totalPosts, before.content?.entity?.totalPosts + 1, `Expected the group to count the approved post.`)
        } else {
            t.diagnostic(`${ACTIVE_GROUPS_FEATURE} is off, so the group's post count wasn't checked.`)
        }
    })

    it(`Should reject a flagged comment`, async function() {
        const post = await createGroupPost(author.session, author.user.id, group.id, 'open', { content: 'A post with a comment.' })
        const comment = await addComment(author.session, post.id, 'A comment to reject.')
        const moderation = await flagForGroup(flagger.session, flagger.user.id, group.id, post.id, comment.id)

        const response = await decide(moderation, 'rejected', 'Against the rules.')

        assert.equal(response.status, 201, JSON.stringify(response.content))
        assert.equal(response.content.entity.postCommentId, comment.id)
        assert.equal(response.content.entity.status, 'rejected')
        assert.equal(response.content.relations?.postComments?.[comment.id]?.groupModerationId, moderation.id,
            `Expected the comment in the relations: ${JSON.stringify(response.content.relations)}`)
        await assertStatus(moderation, 'rejected')

        // The post is left as it was.
        assert.equal(await isOnFeed(flagger, post.id), true, `Expected the post on the group's feed.`)
    })
})
