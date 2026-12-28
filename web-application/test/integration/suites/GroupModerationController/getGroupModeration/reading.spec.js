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
const { createGroupPost } = require('../../../../lib/posts')
const { addComment } = require('../../../../lib/postComments')
const { flagForGroup, moderateForGroup, getGroupModeration } = require('../../../../lib/groupModerations')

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
// Reading one of a group's moderations: what
// GET /group/:groupId/moderation/:id returns, and what it refuses. Who may
// read them in each kind of group is in permissions.spec.js.
//
// The group is Open, with User1 as its admin, User2 as its moderator and
// User3 as a member, who writes the post and the comment User7 flags. A
// second group of User1's, which User3 is in too, holds a moderation of its
// own. User3 reads them: any member can.
// ============================================================================

describe('GET /group/:groupId/moderation/:id', function() {

    let admin = null
    let moderator = null
    let author = null
    let flagger = null

    let group = null
    let otherGroup = null

    let post = null
    let comment = null
    let postModeration = null
    let commentModeration = null
    let otherModeration = null

    before(async function() {
        admin = await loginAs('user1')
        moderator = await loginAs('user2')
        author = await loginAs('user3')
        flagger = await loginAs('user7')

        group = await createGroup(admin.session, { type: 'open' })
        await addConfirmedMember(admin.session, moderator.session, group.id, moderator.user.id)
        await setGroupMemberRole(admin.session, group.id, moderator.user.id, 'moderator')
        await addConfirmedMember(admin.session, author.session, group.id, author.user.id)

        post = await createGroupPost(author.session, author.user.id, group.id, 'open', { content: 'A post to flag.' })
        comment = await addComment(author.session, post.id, 'A comment to flag.')
        postModeration = await flagForGroup(flagger.session, flagger.user.id, group.id, post.id)
        commentModeration = await flagForGroup(flagger.session, flagger.user.id, group.id, post.id, comment.id)

        otherGroup = await createGroup(admin.session, { type: 'open' })
        await addConfirmedMember(admin.session, author.session, otherGroup.id, author.user.id)
        const otherPost = await createGroupPost(author.session, author.user.id, otherGroup.id, 'open', { content: 'A post in another group.' })
        otherModeration = await flagForGroup(flagger.session, flagger.user.id, otherGroup.id, otherPost.id)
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
     * Assert that `response` is a 404 for a moderation that isn't there.
     *
     * @param {Object} response From getGroupModeration().
     *
     * @returns {void}
     */
    const assertNotFound = function(response) {
        assert.equal(response.status, 404, JSON.stringify(response.content))
        assert.equal(response.content?.error?.type, 'not-found')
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

        const response = await getGroupModeration(session, group.id, postModeration.id)

        assert.equal(response.status, 401)
        assert.equal(response.content?.error?.type, 'not-authenticated')
    })

    it(`Should return 400 when the groupId isn't a uuid`, async function() {
        const response = await getGroupModeration(author.session, 'not-a-uuid', postModeration.id)

        assertInvalid(response, 'groupId:invalid')
    })

    it(`Should return 400 when the id isn't a uuid`, async function() {
        const response = await getGroupModeration(author.session, group.id, 'not-a-uuid')

        assertInvalid(response, 'id:invalid')
    })

    it(`Should return 404 when the group doesn't exist`, async function() {
        const groupId = crypto.randomUUID()

        const response = await getGroupModeration(author.session, groupId, postModeration.id)

        assertNotFound(response)
    })

    it(`Should return 404 when the moderation doesn't exist`, async function() {
        const id = crypto.randomUUID()

        const response = await getGroupModeration(author.session, group.id, id)

        assertNotFound(response)
    })

    it(`Should return 404 for another group's moderation`, async function() {
        const response = await getGroupModeration(author.session, group.id, otherModeration.id)

        assertNotFound(response)
    })

    it(`Should return a post's moderation, with the post and its author`, async function() {
        const response = await getGroupModeration(author.session, group.id, postModeration.id)

        assert.equal(response.status, 200, JSON.stringify(response.content))
        const moderation = response.content.entity
        assert.equal(moderation.id, postModeration.id)
        assert.equal(moderation.groupId, group.id)
        assert.equal(moderation.postId, post.id)
        assert.equal(moderation.postCommentId, null)
        assert.equal(moderation.status, 'flagged')

        assert.equal(response.content.relations?.posts?.[post.id]?.content, post.content)
        assert.ok(response.content.relations?.users?.[author.user.id], `Expected the post's author in the relations.`)
    })

    it(`Should return a comment's moderation, with the comment and its author`, async function() {
        const response = await getGroupModeration(author.session, group.id, commentModeration.id)

        assert.equal(response.status, 200, JSON.stringify(response.content))
        const moderation = response.content.entity
        assert.equal(moderation.id, commentModeration.id)
        assert.equal(moderation.postId, post.id)
        assert.equal(moderation.postCommentId, comment.id)
        assert.equal(moderation.status, 'flagged')

        assert.equal(response.content.relations?.postComments?.[comment.id]?.content, comment.content)
        assert.ok(response.content.relations?.users?.[author.user.id], `Expected the comment's author in the relations.`)
    })

    it(`Should return the decision on a moderation, and its reason`, async function() {
        const decided = await createGroupPost(author.session, author.user.id, group.id, 'open', { content: 'A post to reject.' })
        const flagged = await flagForGroup(flagger.session, flagger.user.id, group.id, decided.id)
        await moderateForGroup(moderator.session, moderator.user.id, flagged, 'rejected', 'Against the rules.')

        const response = await getGroupModeration(author.session, group.id, flagged.id)

        assert.equal(response.status, 200, JSON.stringify(response.content))
        assert.equal(response.content.entity.status, 'rejected')
        assert.equal(response.content.entity.reason, 'Against the rules.')
    })
})
