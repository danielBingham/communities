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

const { loginAs } = require('../../../../lib/authentication')
const { createPost, createGroupPost } = require('../../../../lib/posts')
const { addComment, getPostComment } = require('../../../../lib/postComments')
const { COMMENT_REACTIONS_FEATURE, addCommentReaction } = require('../../../../lib/commentReactions')
const { createGroup, deleteGroup, addConfirmedMember, setGroupMemberRole } = require('../../../../lib/groups')
const { blockUser } = require('../../../../lib/relationships')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../../lib/testUsers')
const { isFeatureEnabled } = require('../../../../lib/system')

// A user can't read a comment from anyone they've blocked, or who has blocked
// them, on a post by someone else entirely: they're told it isn't there.
//
// The commenter has blocked `blocked` and `groupModerator`, been blocked by
// `blocker`, and has a block with the site moderator. The author wrote the
// post, and is the admin of a group the commenter is a member of and
// `groupModerator` moderates.
describe('GET /post/:postId/comment/:id', function() {

    let users = null
    let post = null
    let comment = null
    let group = null
    let groupPost = null
    let groupComment = null

    before(async function() {
        await createSuiteUsers({
            'author': { name: 'Test Author' },
            'commenter': { name: 'Test Commenter' },
            'blocked': { name: 'Test Blocked' },
            'blocker': { name: 'Test Blocker' },
            'bystander': { name: 'Test Bystander' },
            'group-moderator': { name: 'Test Group Moderator' },
            'site-moderator': { name: 'Test Site Moderator', siteRole: 'moderator' }
        })
        users = {
            author: await loginAs('author'),
            commenter: await loginAs('commenter'),
            blocked: await loginAs('blocked'),
            blocker: await loginAs('blocker'),
            bystander: await loginAs('bystander'),
            groupModerator: await loginAs('group-moderator'),
            siteModerator: await loginAs('site-moderator')
        }
        const { author, commenter, blocked, blocker, groupModerator, siteModerator } = users

        post = await createPost(author.session, author.user.id, { visibility: 'public' })
        comment = await addComment(commenter.session, post.id, 'A comment some users have blocked.')

        group = await createGroup(author.session, { type: 'private', postPermissions: 'members' })
        await addConfirmedMember(author.session, commenter.session, group.id, commenter.user.id)
        await addConfirmedMember(author.session, groupModerator.session, group.id, groupModerator.user.id)
        await setGroupMemberRole(author.session, group.id, groupModerator.user.id, 'moderator')
        groupPost = await createGroupPost(author.session, author.user.id, group.id, group.type)
        groupComment = await addComment(commenter.session, groupPost.id, 'A comment in a group.')

        await blockUser(commenter.session, commenter.user.id, blocked.user.id)
        await blockUser(blocker.session, blocker.user.id, commenter.user.id)
        await blockUser(commenter.session, commenter.user.id, groupModerator.user.id)
        // Users aren't meant to be able to block site moderators, so the
        // site moderator makes this one.
        await blockUser(siteModerator.session, siteModerator.user.id, commenter.user.id)
    })

    after(async function() {
        if ( group !== null ) {
            await deleteGroup(users.author.session, group.id)
        }
        await deleteSuiteUsers()
    })

    it(`Should NOT return a comment to a user its author has blocked`, async function() {
        const response = await getPostComment(users.blocked.session, post.id, comment.id)

        assert.equal(response.status, 404)
        assert.equal(response.content?.error?.type, 'not-found')
    })

    it(`Should NOT return a comment to a user who has blocked its author`, async function() {
        const response = await getPostComment(users.blocker.session, post.id, comment.id)

        assert.equal(response.status, 404)
        assert.equal(response.content?.error?.type, 'not-found')
    })

    it(`Should return a comment to users who aren't part of the block`, async function() {
        const response = await getPostComment(users.bystander.session, post.id, comment.id)

        assert.equal(response.status, 200)
        assert.equal(response.content.entity.id, comment.id)
    })

    // See documentation/issues/PostComment/bug/
    // the-comment-endpoints-hide-blocked-users-comments-from-site-moderators.md
    it(`Should return a comment to a Site moderator who has a block with its author`, {
        todo: `GET /post/:id ignores a Site moderator's blocks, but the comment endpoints don't.`
    }, async function() {
        const response = await getPostComment(users.siteModerator.session, post.id, comment.id)

        assert.equal(response.status, 200)
        assert.equal(response.content.entity.id, comment.id)
    })

    // What it does today. Whether it should is an open question: see
    // documentation/issues/PostComment/question/
    // should-group-moderators-see-comments-from-users-who-block-them.md
    it(`Should NOT return a comment to a Group Moderator its author has blocked`, async function() {
        const response = await getPostComment(users.groupModerator.session, groupPost.id, groupComment.id)

        assert.equal(response.status, 404)
        assert.equal(response.content?.error?.type, 'not-found')
    })

    it(`Should leave out reactions from users the viewer has blocked, or who have blocked them`, async function(t) {
        const enabled = await isFeatureEnabled(COMMENT_REACTIONS_FEATURE)
        if ( ! enabled ) { t.skip(`${COMMENT_REACTIONS_FEATURE} feature is not enabled`); return }

        const { author, commenter, blocked, blocker, bystander } = users
        const bystandersComment = await addComment(bystander.session, post.id, 'A comment to like.')
        await addCommentReaction(blocked.session, post.id, bystandersComment.id)
        await addCommentReaction(blocker.session, post.id, bystandersComment.id)
        const authorsReaction = await addCommentReaction(author.session, post.id, bystandersComment.id)

        const response = await getPostComment(commenter.session, post.id, bystandersComment.id)

        assert.equal(response.status, 200)
        assert.deepEqual(Object.keys(response.content.relations.commentReactions), [ authorsReaction.id ])
    })
})
