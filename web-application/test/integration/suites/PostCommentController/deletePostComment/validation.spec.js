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
const { addComment, getPostComment, deletePostComment } = require('../../../../lib/postComments')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../../lib/testUsers')

// The ids in the route.
describe('DELETE /post/:postId/comment/:id', function() {

    let users = null
    let post = null
    let otherPost = null
    let comment = null

    before(async function() {
        await createSuiteUsers({
            'author': { name: 'Test Author' },
            'commenter': { name: 'Test Commenter' }
        })
        users = {
            author: await loginAs('author'),
            commenter: await loginAs('commenter')
        }
        const { author, commenter } = users

        post = await createPost(author.session, author.user.id, { visibility: 'public' })
        otherPost = await createPost(author.session, author.user.id, { visibility: 'public' })
        comment = await addComment(commenter.session, post.id, 'Keep me.')
    })

    after(async function() {
        await deleteSuiteUsers()
    })

    /**
     * Assert that deleting `comment` was refused as invalid, and it's still
     * there.
     *
     * @param {Object} session Someone who can see the comment, to check with.
     * @param {Post} post
     * @param {PostComment} comment
     * @param {Object} response The response to the refused request.
     *
     * @returns {Promise<void>}
     */
    const assertRefusedAsInvalid = async function(session, post, comment, response) {
        assert.equal(response.status, 400, `Expected to be refused: ${JSON.stringify(response.content)}`)
        assert.equal(response.content?.error?.type, 'invalid')

        const readBack = await getPostComment(session, post.id, comment.id)
        assert.equal(readBack.status, 200, 'The comment should still be there.')
    }

    it(`Should refuse when the comment isn't on the post in the route`, async function() {
        const response = await deletePostComment(users.commenter.session, otherPost.id, comment.id)

        await assertRefusedAsInvalid(users.author.session, post, comment, response)
    })

    it(`Should refuse when the post in the route doesn't exist`, async function() {
        const response = await deletePostComment(users.commenter.session, crypto.randomUUID(), comment.id)

        await assertRefusedAsInvalid(users.author.session, post, comment, response)
    })

    it(`Should refuse when the post id isn't a uuid`, async function() {
        const response = await deletePostComment(users.commenter.session, 'not-a-uuid', comment.id)

        await assertRefusedAsInvalid(users.author.session, post, comment, response)
    })

    it(`Should return 404 when the comment doesn't exist`, async function() {
        const response = await deletePostComment(users.commenter.session, post.id, crypto.randomUUID())

        assert.equal(response.status, 404)
        assert.equal(response.content?.error?.type, 'not-found')
    })

    it(`Should return 404 when the comment has already been deleted`, async function() {
        const { commenter } = users
        const deletedComment = await addComment(commenter.session, post.id, 'Delete me.')
        const firstResponse = await deletePostComment(commenter.session, post.id, deletedComment.id)
        assert.equal(firstResponse.status, 200)

        const response = await deletePostComment(commenter.session, post.id, deletedComment.id)

        assert.equal(response.status, 404)
        assert.equal(response.content?.error?.type, 'not-found')
    })

    // See documentation/issues/bug/PostComment/
    // malformed-ids-fail-with-a-server-error.md
    it(`Should return 400 when the comment id isn't a uuid`, {
        todo: `The id isn't validated, so the database query fails and it answers with a 500.`
    }, async function() {
        const response = await deletePostComment(users.commenter.session, post.id, 'not-a-uuid')

        assert.equal(response.status, 400)
        assert.equal(response.content?.error?.type, 'invalid')
    })
})
