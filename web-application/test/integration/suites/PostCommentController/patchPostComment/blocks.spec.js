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
const { addComment, patchPostComment } = require('../../../../lib/postComments')
const { blockUser } = require('../../../../lib/relationships')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../../lib/testUsers')

// Editing on a post with a block between two of its commenters: `blocked` has
// been blocked by the commenter, and both can see the author's post. The
// author blocking a commenter is in permissions/lostAccess.spec.js.
describe('PATCH /post/:postId/comment/:id', function() {

    let users = null
    let post = null

    before(async function() {
        await createSuiteUsers({
            'author': { name: 'Test Author' },
            'commenter': { name: 'Test Commenter' },
            'blocked': { name: 'Test Blocked' }
        })
        users = {
            author: await loginAs('author'),
            commenter: await loginAs('commenter'),
            blocked: await loginAs('blocked')
        }
        const { author, commenter, blocked } = users

        post = await createPost(author.session, author.user.id, { visibility: 'public' })
        await blockUser(commenter.session, commenter.user.id, blocked.user.id)
    })

    after(async function() {
        await deleteSuiteUsers()
    })

    it(`Should let a user edit their own comment on a post someone who blocked them has commented on`, async function() {
        const { blocked } = users
        const comment = await addComment(blocked.session, post.id, 'Before the edit.')

        const response = await patchPostComment(blocked.session, post.id, comment.id, {
            id: comment.id,
            content: 'After the edit.'
        })

        assert.equal(response.status, 200)
        assert.equal(response.content.entity.content, 'After the edit.')
    })

    // See documentation/issues/PostComment/bug/
    // edits-and-deletes-reveal-comments-the-user-cant-see.md
    it(`Should tell a user its author has blocked that a comment isn't there`, {
        todo: `It answers with a 403, as for a comment they can see, which says that the comment exists.`
    }, async function() {
        const { commenter, blocked } = users
        const comment = await addComment(commenter.session, post.id, 'Before the edit.')

        const response = await patchPostComment(blocked.session, post.id, comment.id, {
            id: comment.id,
            content: 'After the edit.'
        })

        assert.equal(response.status, 404)
        assert.equal(response.content?.error?.type, 'not-found')
    })
})
