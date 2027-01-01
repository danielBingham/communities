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
const { createPost } = require('../../../../lib/posts')
const { addComment, getPostComments } = require('../../../../lib/postComments')
const { blockUser } = require('../../../../lib/relationships')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../../lib/testUsers')

// A user doesn't see the comments of anyone they've blocked, or who has
// blocked them, on a post by someone else entirely. The author blocking
// someone from the whole post is in permissions/feedPosts.spec.js.
//
// The author's post has a comment from each of the other four. The viewer has
// blocked `blocked`, and been blocked by `blocker`. The site moderator has a
// block with `blocker` too.
describe('GET /post/:postId/comments', function() {

    let users = null
    let post = null

    let viewersComment = null
    let blockedsComment = null
    let blockersComment = null
    let bystandersComment = null

    before(async function() {
        await createSuiteUsers({
            'author': { name: 'Test Author' },
            'viewer': { name: 'Test Viewer' },
            'blocked': { name: 'Test Blocked' },
            'blocker': { name: 'Test Blocker' },
            'bystander': { name: 'Test Bystander' },
            'site-moderator': { name: 'Test Site Moderator', siteRole: 'moderator' }
        })
        users = {
            author: await loginAs('author'),
            viewer: await loginAs('viewer'),
            blocked: await loginAs('blocked'),
            blocker: await loginAs('blocker'),
            bystander: await loginAs('bystander'),
            siteModerator: await loginAs('site-moderator')
        }
        const { author, viewer, blocked, blocker, bystander, siteModerator } = users

        post = await createPost(author.session, author.user.id, { visibility: 'public' })
        viewersComment = await addComment(viewer.session, post.id, 'From the viewer.')
        blockedsComment = await addComment(blocked.session, post.id, 'From someone the viewer has blocked.')
        blockersComment = await addComment(blocker.session, post.id, 'From someone who has blocked the viewer.')
        bystandersComment = await addComment(bystander.session, post.id, 'From a bystander.')

        await blockUser(viewer.session, viewer.user.id, blocked.user.id)
        await blockUser(blocker.session, blocker.user.id, viewer.user.id)
        // Users aren't meant to be able to block site moderators, so the
        // site moderator makes this one.
        await blockUser(siteModerator.session, siteModerator.user.id, blocker.user.id)
    })

    after(async function() {
        await deleteSuiteUsers()
    })

    it(`Should leave out comments from users the viewer has blocked, or who have blocked them`, async function() {
        const response = await getPostComments(users.viewer.session, post.id)

        assert.equal(response.status, 200)
        assert.deepEqual(response.content.list, [ viewersComment.id, bystandersComment.id ])
        assert.deepEqual(
            Object.keys(response.content.dictionary).sort(),
            [ viewersComment.id, bystandersComment.id ].sort()
        )
    })

    it(`Should leave them out of the count too`, async function() {
        const response = await getPostComments(users.viewer.session, post.id)

        assert.equal(response.status, 200)
        assert.equal(Number(response.content.meta.count), 2)
    })

    it(`Should leave out the viewer's comments for a user they've blocked`, async function() {
        const response = await getPostComments(users.blocked.session, post.id)

        assert.equal(response.status, 200)
        assert.deepEqual(response.content.list, [ blockedsComment.id, blockersComment.id, bystandersComment.id ])
    })

    it(`Should leave out the viewer's comments for a user who has blocked them`, async function() {
        const response = await getPostComments(users.blocker.session, post.id)

        assert.equal(response.status, 200)
        assert.deepEqual(response.content.list, [ blockedsComment.id, blockersComment.id, bystandersComment.id ])
    })

    it(`Should return every comment to users who aren't part of a block`, async function() {
        const response = await getPostComments(users.bystander.session, post.id)

        assert.equal(response.status, 200)
        assert.deepEqual(response.content.list, [
            viewersComment.id,
            blockedsComment.id,
            blockersComment.id,
            bystandersComment.id
        ])
    })

    // See documentation/issues/bug/PostComment/
    // the-comment-endpoints-hide-blocked-users-comments-from-site-moderators.md
    it(`Should return every comment to a Site moderator, blocks or not`, {
        todo: `GET /post/:id ignores a Site moderator's blocks, but the comment endpoints don't.`
    }, async function() {
        const response = await getPostComments(users.siteModerator.session, post.id)

        assert.equal(response.status, 200)
        assert.deepEqual(response.content.list, [
            viewersComment.id,
            blockedsComment.id,
            blockersComment.id,
            bystandersComment.id
        ])
    })
})
