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
const {
    createGroup,
    deleteGroup,
    addConfirmedMember,
    setGroupMemberRole
} = require('../../../../lib/groups')
const { createGroupPost, getPost } = require('../../../../lib/posts')
const { addComment, getPostComments } = require('../../../../lib/postComments')
const { flagBody, postGroupModerations } = require('../../../../lib/groupModerations')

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

// ============================================================================
// Flagging a post, or a comment on one, for a group's moderators: what
// POST /group/:groupId/moderations takes, what it refuses, and what it
// changes. Who may flag in each kind of group is in permissions.spec.js.
//
// The group is Open, with User1 as its admin, User2 as its moderator and
// User3 as a member, who writes the posts and comments flagged. User7, who
// is a member of nothing, flags them: anyone can, in an Open group. A
// Private Group of User1's holds a post from elsewhere.
// ============================================================================

describe('POST /group/:groupId/moderations', function() {

    let admin = null
    let moderator = null
    let author = null
    let flagger = null

    let group = null
    let otherGroup = null

    before(async function() {
        admin = await loginAs('user1')
        moderator = await loginAs('user2')
        author = await loginAs('user3')
        flagger = await loginAs('user7')

        group = await createGroup(admin.session, { type: 'open' })
        await addConfirmedMember(admin.session, moderator.session, group.id, moderator.user.id)
        await setGroupMemberRole(admin.session, group.id, moderator.user.id, 'moderator')
        await addConfirmedMember(admin.session, author.session, group.id, author.user.id)

        otherGroup = await createGroup(admin.session, { type: 'private', postPermissions: 'members' })
    })

    after(async function() {
        for (const each of [ group, otherGroup ]) {
            if ( each ) await deleteGroup(admin.session, each.id)
        }
        for (const user of [ admin, moderator, author, flagger ]) {
            if ( user ) await logout(user.session)
        }
    })

    /**
     * Make a post of User3's in the group, for a test to flag.
     *
     * @returns {Promise<Post>}
     */
    const createPostToFlag = async function() {
        return await createGroupPost(author.session, author.user.id, group.id, 'open', { content: 'A post to flag.' })
    }

    /**
     * Assert that `response` is a 400 for an invalid request, with an error
     * of `type` among its errors.
     *
     * @param {Object} response From postGroupModerations().
     * @param {string} type 'status:invalid', 'groupId:invalid', ...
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
        const post = await createPostToFlag()

        const response = await postGroupModerations(session, group.id, flagBody(flagger.user.id, group.id, post.id))

        assert.equal(response.status, 401)
        assert.equal(response.content?.error?.type, 'not-authenticated')
    })

    it(`Should return 400 when the groupId isn't a uuid`, async function() {
        const post = await createPostToFlag()

        const response = await postGroupModerations(flagger.session, 'not-a-uuid', flagBody(flagger.user.id, group.id, post.id))

        assertInvalid(response, 'groupId:invalid')
    })

    it(`Should return 404 when the group doesn't exist`, async function() {
        const groupId = crypto.randomUUID()
        const post = await createPostToFlag()

        const response = await postGroupModerations(flagger.session, groupId, flagBody(flagger.user.id, groupId, post.id))

        assert.equal(response.status, 404)
        assert.equal(response.content?.error?.type, 'not-found')
    })

    it(`Should return 400 when the body's groupId isn't the route's`, async function() {
        const post = await createPostToFlag()

        const response = await postGroupModerations(flagger.session, group.id, flagBody(flagger.user.id, otherGroup.id, post.id))

        assert.equal(response.status, 400)
        assert.equal(response.content?.error?.type, 'groupId:invalid')
    })

    it(`Should return 403 when flagging as someone else`, async function() {
        const post = await createPostToFlag()

        const response = await postGroupModerations(flagger.session, group.id, flagBody(moderator.user.id, group.id, post.id))

        assert.equal(response.status, 403)
        assert.equal(response.content?.error?.type, 'not-authorized')
    })

    it(`Should return 403 when the post is in another group`, async function() {
        const elsewhere = await createGroupPost(admin.session, admin.user.id, otherGroup.id, 'private', { content: 'A post in another group.' })

        const response = await postGroupModerations(flagger.session, group.id, flagBody(flagger.user.id, group.id, elsewhere.id))

        assert.equal(response.status, 403, JSON.stringify(response.content))
        assert.equal(response.content?.error?.type, 'not-authorized')
    })

    it(`Should return 403 when the post doesn't exist`, async function() {
        const postId = crypto.randomUUID()

        const response = await postGroupModerations(flagger.session, group.id, flagBody(flagger.user.id, group.id, postId))

        assert.equal(response.status, 403, JSON.stringify(response.content))
        assert.equal(response.content?.error?.type, 'not-authorized')
    })

    it(`Should return 400 when the comment isn't on the post`, async function() {
        const post = await createPostToFlag()
        const other = await createPostToFlag()
        const comment = await addComment(author.session, other.id, 'A comment on another post.')

        const response = await postGroupModerations(flagger.session, group.id, flagBody(flagger.user.id, group.id, post.id, comment.id))

        assertInvalid(response, 'postCommentId:invalid')
    })

    it(`Should return 400 for a status that isn't a moderation's`, async function() {
        const post = await createPostToFlag()

        // A post is held for approval ('pending') by the server, never by a
        // request.
        for (const status of [ 'pending', 'removed' ]) {
            const response = await postGroupModerations(flagger.session, group.id, { ...flagBody(flagger.user.id, group.id, post.id), status: status })

            assertInvalid(response, 'status:invalid')
        }
    })

    it(`Should only let someone who doesn't moderate the group flag, not decide`, async function() {
        const post = await createPostToFlag()

        for (const status of [ 'approved', 'rejected' ]) {
            const response = await postGroupModerations(flagger.session, group.id, { ...flagBody(flagger.user.id, group.id, post.id), status: status })

            assertInvalid(response, 'status:not-authorized')
        }

        // The post isn't flagged.
        const read = await getPost(admin.session, post.id)
        assert.equal(read.content?.entity?.groupModerationId, null)
    })

    it(`Should flag a post`, async function() {
        const post = await createPostToFlag()

        const response = await postGroupModerations(flagger.session, group.id, flagBody(flagger.user.id, group.id, post.id))

        assert.equal(response.status, 201, JSON.stringify(response.content))
        const moderation = response.content.entity
        assert.equal(moderation.groupId, group.id)
        assert.equal(moderation.postId, post.id)
        assert.equal(moderation.postCommentId, null)
        assert.equal(moderation.status, 'flagged')

        // The post comes back with it, marked, and so does its author.
        assert.equal(response.content.relations?.posts?.[post.id]?.groupModerationId, moderation.id)
        assert.ok(response.content.relations?.users?.[author.user.id], `Expected the post's author in the relations.`)

        // The post is marked when it's read again.
        const read = await getPost(admin.session, post.id)
        assert.equal(read.content?.entity?.groupModerationId, moderation.id)
    })

    it(`Should flag a comment, and leave its post unflagged`, async function() {
        const post = await createPostToFlag()
        const comment = await addComment(author.session, post.id, 'A comment to flag.')

        const response = await postGroupModerations(flagger.session, group.id, flagBody(flagger.user.id, group.id, post.id, comment.id))

        assert.equal(response.status, 201, JSON.stringify(response.content))
        const moderation = response.content.entity
        assert.equal(moderation.groupId, group.id)
        assert.equal(moderation.postId, post.id)
        assert.equal(moderation.postCommentId, comment.id)
        assert.equal(moderation.status, 'flagged')
        assert.equal(response.content.relations?.postComments?.[comment.id]?.groupModerationId, moderation.id)

        // The comment is marked when it's read again, and the post isn't.
        const comments = await getPostComments(admin.session, post.id)
        assert.equal(comments.content?.dictionary?.[comment.id]?.groupModerationId, moderation.id)
        const read = await getPost(admin.session, post.id)
        assert.equal(read.content?.entity?.groupModerationId, null)
    })

    it(`Should let a post and a comment on it be flagged apart`, async function() {
        const post = await createPostToFlag()
        const comment = await addComment(author.session, post.id, 'A comment to flag.')

        const commentResponse = await postGroupModerations(flagger.session, group.id, flagBody(flagger.user.id, group.id, post.id, comment.id))
        const postResponse = await postGroupModerations(flagger.session, group.id, flagBody(flagger.user.id, group.id, post.id))

        assert.equal(commentResponse.status, 201, JSON.stringify(commentResponse.content))
        assert.equal(postResponse.status, 201, JSON.stringify(postResponse.content))
        assert.notEqual(postResponse.content.entity.id, commentResponse.content.entity.id)
    })

    it(`Should return 409 when the post has already been flagged`, async function() {
        const post = await createPostToFlag()
        const first = await postGroupModerations(flagger.session, group.id, flagBody(flagger.user.id, group.id, post.id))
        assert.equal(first.status, 201, JSON.stringify(first.content))

        // By anyone: here, the group's own moderator.
        const response = await postGroupModerations(moderator.session, group.id, flagBody(moderator.user.id, group.id, post.id))

        assert.equal(response.status, 409)
        assert.equal(response.content?.error?.type, 'conflict')
        const read = await getPost(admin.session, post.id)
        assert.equal(read.content?.entity?.groupModerationId, first.content.entity.id)
    })

    it(`Should return 409 when the comment has already been flagged`, async function() {
        const post = await createPostToFlag()
        const comment = await addComment(author.session, post.id, 'A comment to flag.')
        const first = await postGroupModerations(flagger.session, group.id, flagBody(flagger.user.id, group.id, post.id, comment.id))
        assert.equal(first.status, 201, JSON.stringify(first.content))

        const response = await postGroupModerations(moderator.session, group.id, flagBody(moderator.user.id, group.id, post.id, comment.id))

        assert.equal(response.status, 409)
        assert.equal(response.content?.error?.type, 'conflict')
    })
})
