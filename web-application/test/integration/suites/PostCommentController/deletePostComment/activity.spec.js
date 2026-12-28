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
const { getPost, createPost } = require('../../../../lib/posts')
const { addComment, deletePostComment } = require('../../../../lib/postComments')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../../lib/testUsers')

// Deleting a comment takes away the one it added to its post's activity,
// which "Most Activity" sorts feeds by.
describe('DELETE /post/:postId/comment/:id', function() {

    let users = null

    before(async function() {
        await createSuiteUsers({
            'author': { name: 'Test Author' },
            'commenter': { name: 'Test Commenter' }
        })
        users = {
            author: await loginAs('author'),
            commenter: await loginAs('commenter')
        }
    })

    after(async function() {
        await deleteSuiteUsers()
    })

    it(`Should take one away from the post's activity`, async function() {
        const { author, commenter } = users
        const post = await createPost(author.session, author.user.id, { visibility: 'public' })
        const comment = await addComment(commenter.session, post.id, 'Delete me.')
        await addComment(commenter.session, post.id, 'Keep me.')
        const postBefore = await getPost(author.session, post.id)
        const activity = Number(postBefore.content.entity.activity)

        const response = await deletePostComment(commenter.session, post.id, comment.id)

        assert.equal(response.status, 200)
        assert.equal(Number(response.content.relations.posts[post.id].activity), activity - 1)

        const postAfter = await getPost(author.session, post.id)
        assert.equal(Number(postAfter.content.entity.activity), activity - 1)
    })

    it(`Should leave the activity where it started once every comment is deleted`, async function() {
        const { author, commenter } = users
        const post = await createPost(author.session, author.user.id, { visibility: 'public' })
        const first = await addComment(commenter.session, post.id, 'One.')
        const second = await addComment(commenter.session, post.id, 'Two.')

        await deletePostComment(commenter.session, post.id, first.id)
        await deletePostComment(commenter.session, post.id, second.id)

        const postAfter = await getPost(author.session, post.id)
        assert.equal(Number(postAfter.content.entity.activity), Number(post.activity))
    })

    // See documentation/issues/PostComment/bug/
    // comments-made-or-deleted-at-the-same-moment-miscount-activity.md
    it(`Should count comments deleted at the same moment`, {
        todo: `Each request reads the activity and writes it back minus one, so they overwrite each other.`
    }, async function() {
        const { author, commenter } = users
        const post = await createPost(author.session, author.user.id, { visibility: 'public' })
        const first = await addComment(commenter.session, post.id, 'One.')
        const second = await addComment(commenter.session, post.id, 'Two.')
        const third = await addComment(commenter.session, post.id, 'Three.')
        const fourth = await addComment(commenter.session, post.id, 'Four.')

        await Promise.all([
            deletePostComment(commenter.session, post.id, first.id),
            deletePostComment(commenter.session, post.id, second.id),
            deletePostComment(commenter.session, post.id, third.id),
            deletePostComment(commenter.session, post.id, fourth.id)
        ])

        const postAfter = await getPost(author.session, post.id)
        assert.equal(Number(postAfter.content.entity.activity), Number(post.activity))
    })
})
