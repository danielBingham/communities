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
const { addComment, getPostComment, patchPostComment } = require('../../../../lib/postComments')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../../lib/testUsers')

// The ids in the route, and the edit in the body. The commenter has commented
// on one of the author's PUBLIC posts, and the author has another, and a
// PRIVATE one the commenter can't see.
//
// `comment` is never successfully edited: the tests of edits that go through
// make their own.
describe('PATCH /post/:postId/comment/:id', function() {

    let users = null
    let post = null
    let otherPost = null
    let privatePost = null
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
        privatePost = await createPost(author.session, author.user.id, { visibility: 'private' })
        comment = await addComment(commenter.session, post.id, 'Before the edit.')
    })

    after(async function() {
        await deleteSuiteUsers()
    })

    /**
     * Assert that an edit was refused as invalid, and `comment` is as it was.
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
        assert.deepEqual(readBack.content.entity, comment)
    }

    describe('the ids', function() {

        it(`Should refuse an edit whose id isn't the one in the route`, async function() {
            const response = await patchPostComment(users.commenter.session, post.id, comment.id, {
                id: crypto.randomUUID(),
                content: 'After the edit.'
            })

            await assertRefusedAsInvalid(users.author.session, post, comment, response)
        })

        it(`Should refuse an edit without an id`, async function() {
            const response = await patchPostComment(users.commenter.session, post.id, comment.id, {
                content: 'After the edit.'
            })

            await assertRefusedAsInvalid(users.author.session, post, comment, response)
        })

        it(`Should refuse an edit when the comment isn't on the post in the route`, async function() {
            const response = await patchPostComment(users.commenter.session, otherPost.id, comment.id, {
                id: comment.id,
                content: 'After the edit.'
            })

            await assertRefusedAsInvalid(users.author.session, post, comment, response)
        })

        it(`Should return 404 when the comment doesn't exist`, async function() {
            const id = crypto.randomUUID()

            const response = await patchPostComment(users.commenter.session, post.id, id, {
                id: id,
                content: 'After the edit.'
            })

            assert.equal(response.status, 404)
            assert.equal(response.content?.error?.type, 'not-found')
        })

        // See documentation/issues/PostComment/bug/
        // edits-and-deletes-reveal-comments-the-user-cant-see.md
        it(`Should return 404 when the comment is on another post, which the user can't see`, {
            todo: `It answers with a 400 saying the post is wrong, which says that the comment exists.`
        }, async function() {
            const hiddenComment = await addComment(users.author.session, privatePost.id, 'On a PRIVATE post.')

            const response = await patchPostComment(users.commenter.session, post.id, hiddenComment.id, {
                id: hiddenComment.id,
                content: 'After the edit.'
            })

            assert.equal(response.status, 404)
            assert.equal(response.content?.error?.type, 'not-found')
        })

        // See documentation/issues/PostComment/bug/
        // missing-comments-and-posts-fail-with-a-server-error.md
        it(`Should return 404 when the post doesn't exist`, {
            todo: `PostPermissions throws when it can't load the post, so it answers with a 500.`
        }, async function() {
            const response = await patchPostComment(users.commenter.session, crypto.randomUUID(), comment.id, {
                id: comment.id,
                content: 'After the edit.'
            })

            assert.equal(response.status, 404)
            assert.equal(response.content?.error?.type, 'not-found')
        })

        // See documentation/issues/PostComment/bug/
        // malformed-ids-fail-with-a-server-error.md
        it(`Should return 400 when the post id isn't a uuid`, {
            todo: `The id isn't validated, so the database query fails and it answers with a 500.`
        }, async function() {
            const response = await patchPostComment(users.commenter.session, 'not-a-uuid', comment.id, {
                id: comment.id,
                content: 'After the edit.'
            })

            assert.equal(response.status, 400)
            assert.equal(response.content?.error?.type, 'invalid')
        })

        // See the same issue.
        it(`Should return 400 when the comment id isn't a uuid`, {
            todo: `The id isn't validated, so the database query fails and it answers with a 500.`
        }, async function() {
            const response = await patchPostComment(users.commenter.session, post.id, 'not-a-uuid', {
                id: 'not-a-uuid',
                content: 'After the edit.'
            })

            assert.equal(response.status, 400)
            assert.equal(response.content?.error?.type, 'invalid')
        })
    })

    describe('content', function() {

        it(`Should refuse an edit without content`, async function() {
            const response = await patchPostComment(users.commenter.session, post.id, comment.id, {
                id: comment.id
            })

            await assertRefusedAsInvalid(users.author.session, post, comment, response)
        })

        it(`Should refuse null content`, async function() {
            const response = await patchPostComment(users.commenter.session, post.id, comment.id, {
                id: comment.id,
                content: null
            })

            await assertRefusedAsInvalid(users.author.session, post, comment, response)
        })

        it(`Should refuse content that's a number`, async function() {
            const response = await patchPostComment(users.commenter.session, post.id, comment.id, {
                id: comment.id,
                content: 5
            })

            await assertRefusedAsInvalid(users.author.session, post, comment, response)
        })

        it(`Should refuse content that's an object`, async function() {
            const response = await patchPostComment(users.commenter.session, post.id, comment.id, {
                id: comment.id,
                content: { text: 'After the edit.' }
            })

            await assertRefusedAsInvalid(users.author.session, post, comment, response)
        })

        it(`Should refuse content that's an array`, async function() {
            const response = await patchPostComment(users.commenter.session, post.id, comment.id, {
                id: comment.id,
                content: [ 'After the edit.' ]
            })

            await assertRefusedAsInvalid(users.author.session, post, comment, response)
        })

        it(`Should refuse more than 5,000 characters`, async function() {
            const response = await patchPostComment(users.commenter.session, post.id, comment.id, {
                id: comment.id,
                content: 'a'.repeat(5001)
            })

            await assertRefusedAsInvalid(users.author.session, post, comment, response)
        })

        it(`Should accept 4,999 characters`, async function() {
            const { commenter } = users
            const longComment = await addComment(commenter.session, post.id, 'Before the edit.')

            const response = await patchPostComment(commenter.session, post.id, longComment.id, {
                id: longComment.id,
                content: 'a'.repeat(4999)
            })

            assert.equal(response.status, 200)
            assert.equal(response.content.entity.content.length, 4999)
        })

        // See documentation/issues/PostComment/bug/
        // comments-of-exactly-5000-characters-are-refused.md
        it(`Should accept exactly 5,000 characters`, {
            todo: `The comment form takes 5,000 characters, but the server only accepts fewer than 5,000.`
        }, async function() {
            const { commenter } = users
            const longComment = await addComment(commenter.session, post.id, 'Before the edit.')

            const response = await patchPostComment(commenter.session, post.id, longComment.id, {
                id: longComment.id,
                content: 'a'.repeat(5000)
            })

            assert.equal(response.status, 200)
            assert.equal(response.content.entity.content.length, 5000)
        })

        // See documentation/issues/PostComment/bug/
        // empty-comments-can-be-posted.md
        it(`Should refuse empty content`, {
            todo: `Nothing checks that a comment has any text.`
        }, async function() {
            const { commenter } = users
            const emptiedComment = await addComment(commenter.session, post.id, 'Before the edit.')

            const response = await patchPostComment(commenter.session, post.id, emptiedComment.id, {
                id: emptiedComment.id,
                content: ''
            })

            assert.equal(response.status, 400)
            assert.equal(response.content?.error?.type, 'invalid')
        })

        // See the same issue.
        it(`Should refuse content that's only spaces`, {
            todo: `Nothing checks that a comment has any text.`
        }, async function() {
            const { commenter } = users
            const emptiedComment = await addComment(commenter.session, post.id, 'Before the edit.')

            const response = await patchPostComment(commenter.session, post.id, emptiedComment.id, {
                id: emptiedComment.id,
                content: '   '
            })

            assert.equal(response.status, 400)
            assert.equal(response.content?.error?.type, 'invalid')
        })

        // See documentation/issues/PostComment/bug/
        // some-invalid-comments-fail-with-a-server-error.md
        it(`Should return 400 when the request has no body`, {
            todo: `The controller reads \`id\` from a body that isn't there, so it answers with a 500.`
        }, async function() {
            const response = await patchPostComment(users.commenter.session, post.id, comment.id)

            assert.equal(response.status, 400)
            assert.equal(response.content?.error?.type, 'invalid')
        })

        // See the same issue.
        it(`Should return 400 when the content has a null character`, {
            todo: `PostgreSQL can't store a null character in text, so the update fails and it answers with a 500.`
        }, async function() {
            const response = await patchPostComment(users.commenter.session, post.id, comment.id, {
                id: comment.id,
                content: 'Before\u0000after.'
            })

            assert.equal(response.status, 400)
            assert.equal(response.content?.error?.type, 'invalid')
        })
    })

    describe(`fields the user can't change`, function() {

        it(`Should refuse to give the comment to another user`, async function() {
            const response = await patchPostComment(users.commenter.session, post.id, comment.id, {
                id: comment.id,
                userId: users.author.user.id,
                content: 'After the edit.'
            })

            await assertRefusedAsInvalid(users.author.session, post, comment, response)
        })

        it(`Should refuse to move the comment to another post`, async function() {
            const response = await patchPostComment(users.commenter.session, post.id, comment.id, {
                id: comment.id,
                postId: otherPost.id,
                content: 'After the edit.'
            })

            await assertRefusedAsInvalid(users.author.session, post, comment, response)
        })

        it(`Should refuse a \`siteModerationId\``, async function() {
            const response = await patchPostComment(users.commenter.session, post.id, comment.id, {
                id: comment.id,
                siteModerationId: crypto.randomUUID(),
                content: 'After the edit.'
            })

            await assertRefusedAsInvalid(users.author.session, post, comment, response)
        })

        it(`Should refuse a \`groupModerationId\``, async function() {
            const response = await patchPostComment(users.commenter.session, post.id, comment.id, {
                id: comment.id,
                groupModerationId: crypto.randomUUID(),
                content: 'After the edit.'
            })

            await assertRefusedAsInvalid(users.author.session, post, comment, response)
        })

        it(`Should refuse a \`createdDate\``, async function() {
            const response = await patchPostComment(users.commenter.session, post.id, comment.id, {
                id: comment.id,
                createdDate: '2001-01-01T00:00:00.000Z',
                content: 'After the edit.'
            })

            await assertRefusedAsInvalid(users.author.session, post, comment, response)
        })

        it(`Should refuse an \`updatedDate\``, async function() {
            const response = await patchPostComment(users.commenter.session, post.id, comment.id, {
                id: comment.id,
                updatedDate: '2001-01-01T00:00:00.000Z',
                content: 'After the edit.'
            })

            await assertRefusedAsInvalid(users.author.session, post, comment, response)
        })

        // What the client sends.
        it(`Should accept the comment's own \`userId\` and \`postId\``, async function() {
            const { commenter } = users
            const ownComment = await addComment(commenter.session, post.id, 'Before the edit.')

            const response = await patchPostComment(commenter.session, post.id, ownComment.id, {
                id: ownComment.id,
                userId: ownComment.userId,
                postId: ownComment.postId,
                content: 'After the edit.'
            })

            assert.equal(response.status, 200)
            assert.equal(response.content.entity.content, 'After the edit.')
        })
    })
})
