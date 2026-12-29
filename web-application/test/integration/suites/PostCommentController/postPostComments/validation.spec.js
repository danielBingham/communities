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
const { postPostComments, getPostComments } = require('../../../../lib/postComments')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../../lib/testUsers')

// The post id in the route, and the comment in the body.
describe('POST /post/:postId/comments', function() {

    let users = null
    let post = null

    before(async function() {
        await createSuiteUsers({
            'author': { name: 'Test Author' },
            'commenter': { name: 'Test Commenter' }
        })
        users = {
            author: await loginAs('author'),
            commenter: await loginAs('commenter')
        }
        post = await createPost(users.author.session, users.author.user.id, { visibility: 'public' })
    })

    after(async function() {
        await deleteSuiteUsers()
    })

    /**
     * Assert that a comment was refused as invalid, and wasn't made.
     *
     * @param {Object} session Someone who can see the post, to check with.
     * @param {Post} post A post without any comments of its own.
     * @param {Object} response The response to the refused request.
     *
     * @returns {Promise<void>}
     */
    const assertRefusedAsInvalid = async function(session, post, response) {
        assert.equal(response.status, 400, `Expected to be refused: ${JSON.stringify(response.content)}`)
        assert.equal(response.content?.error?.type, 'invalid')

        const list = await getPostComments(session, post.id)
        assert.deepEqual(list.content.list, [], 'No comment should have been made.')
    }

    describe('the post id', function() {

        it(`Should return 404 when the post doesn't exist`, async function() {
            const response = await postPostComments(users.commenter.session, crypto.randomUUID(), { content: 'A comment.' })

            assert.equal(response.status, 404)
            assert.equal(response.content?.error?.type, 'not-found')
        })

        // See documentation/issues/PostComment/bug/
        // malformed-ids-fail-with-a-server-error.md
        it(`Should return 400 when the post id isn't a uuid`, {
            todo: `The id isn't validated, so the database query fails and it answers with a 500.`
        }, async function() {
            const response = await postPostComments(users.commenter.session, 'not-a-uuid', { content: 'A comment.' })

            assert.equal(response.status, 400)
            assert.equal(response.content?.error?.type, 'invalid')
        })
    })

    describe('content', function() {

        // Every comment here should be refused, so the post has none.
        let emptyPost = null

        before(async function() {
            emptyPost = await createPost(users.author.session, users.author.user.id, { visibility: 'public' })
        })

        it(`Should refuse a comment without content`, async function() {
            const response = await postPostComments(users.commenter.session, emptyPost.id, {})

            await assertRefusedAsInvalid(users.author.session, emptyPost, response)
        })

        it(`Should refuse null content`, async function() {
            const response = await postPostComments(users.commenter.session, emptyPost.id, { content: null })

            await assertRefusedAsInvalid(users.author.session, emptyPost, response)
        })

        it(`Should refuse content that's a number`, async function() {
            const response = await postPostComments(users.commenter.session, emptyPost.id, { content: 5 })

            await assertRefusedAsInvalid(users.author.session, emptyPost, response)
        })

        it(`Should refuse content that's an object`, async function() {
            const response = await postPostComments(users.commenter.session, emptyPost.id, { content: { text: 'A comment.' } })

            await assertRefusedAsInvalid(users.author.session, emptyPost, response)
        })

        it(`Should refuse content that's an array`, async function() {
            const response = await postPostComments(users.commenter.session, emptyPost.id, { content: [ 'A comment.' ] })

            await assertRefusedAsInvalid(users.author.session, emptyPost, response)
        })

        it(`Should refuse more than 5,000 characters`, async function() {
            const response = await postPostComments(users.commenter.session, emptyPost.id, { content: 'a'.repeat(5001) })

            await assertRefusedAsInvalid(users.author.session, emptyPost, response)
        })
    })

    it(`Should accept 4,999 characters`, async function() {
        const response = await postPostComments(users.commenter.session, post.id, { content: 'a'.repeat(4999) })

        assert.equal(response.status, 201)
        assert.equal(response.content.entity.content.length, 4999)
    })

    // See documentation/issues/PostComment/bug/
    // comments-of-exactly-5000-characters-are-refused.md
    it(`Should accept exactly 5,000 characters`, {
        todo: `The comment form takes 5,000 characters, but the server only accepts fewer than 5,000.`
    }, async function() {
        const response = await postPostComments(users.commenter.session, post.id, { content: 'a'.repeat(5000) })

        assert.equal(response.status, 201)
        assert.equal(response.content.entity.content.length, 5000)
    })

    // See documentation/issues/PostComment/bug/
    // empty-comments-can-be-posted.md
    it(`Should refuse empty content`, {
        todo: `Nothing checks that a comment has any text.`
    }, async function() {
        const response = await postPostComments(users.commenter.session, post.id, { content: '' })

        assert.equal(response.status, 400)
        assert.equal(response.content?.error?.type, 'invalid')
    })

    // See the same issue.
    it(`Should refuse content that's only spaces`, {
        todo: `Nothing checks that a comment has any text.`
    }, async function() {
        const response = await postPostComments(users.commenter.session, post.id, { content: '   ' })

        assert.equal(response.status, 400)
        assert.equal(response.content?.error?.type, 'invalid')
    })

    // See documentation/issues/PostComment/bug/
    // some-invalid-comments-fail-with-a-server-error.md
    it(`Should return 400 when the request has no body`, {
        todo: `The controller reads \`content\` from a body that isn't there, so it answers with a 500.`
    }, async function() {
        const response = await postPostComments(users.commenter.session, post.id)

        assert.equal(response.status, 400)
        assert.equal(response.content?.error?.type, 'invalid')
    })

    // See the same issue.
    it(`Should return 400 when the content has a null character`, {
        todo: `PostgreSQL can't store a null character in text, so the insert fails and it answers with a 500.`
    }, async function() {
        const response = await postPostComments(users.commenter.session, post.id, { content: 'Before\u0000after.' })

        assert.equal(response.status, 400)
        assert.equal(response.content?.error?.type, 'invalid')
    })

    // The controller only takes `content` from the body. PATCH refuses these
    // instead; whether POST should too is an open question. See
    // documentation/issues/PostComment/question/
    // should-creating-a-comment-refuse-fields-the-user-cant-set.md

    it(`Should ignore another user's \`userId\``, async function() {
        const { commenter } = users

        const response = await postPostComments(commenter.session, post.id, {
            content: 'A comment.',
            userId: users.author.user.id
        })

        assert.equal(response.status, 201)
        assert.equal(response.content.entity.userId, commenter.user.id)
    })

    it(`Should ignore another \`postId\``, async function() {
        const { commenter } = users

        const response = await postPostComments(commenter.session, post.id, {
            content: 'A comment.',
            postId: crypto.randomUUID()
        })

        assert.equal(response.status, 201)
        assert.equal(response.content.entity.postId, post.id)
    })

    it(`Should ignore an \`id\``, async function() {
        const { commenter } = users

        const response = await postPostComments(commenter.session, post.id, {
            content: 'A comment.',
            id: '11111111-1111-4111-8111-111111111111'
        })

        assert.equal(response.status, 201)
        assert.notEqual(response.content.entity.id, '11111111-1111-4111-8111-111111111111')
    })

    it(`Should ignore a \`siteModerationId\``, async function() {
        const { commenter } = users

        const response = await postPostComments(commenter.session, post.id, {
            content: 'A comment.',
            siteModerationId: crypto.randomUUID()
        })

        assert.equal(response.status, 201)
        assert.equal(response.content.entity.siteModerationId, null)
    })

    it(`Should ignore a \`groupModerationId\``, async function() {
        const { commenter } = users

        const response = await postPostComments(commenter.session, post.id, {
            content: 'A comment.',
            groupModerationId: crypto.randomUUID()
        })

        assert.equal(response.status, 201)
        assert.equal(response.content.entity.groupModerationId, null)
    })

    it(`Should ignore a \`createdDate\``, async function() {
        const { commenter } = users

        const response = await postPostComments(commenter.session, post.id, {
            content: 'A comment.',
            createdDate: '2001-01-01T00:00:00.000Z'
        })

        assert.equal(response.status, 201)
        assert.notEqual(response.content.entity.createdDate, '2001-01-01T00:00:00.000Z')
    })

    it(`Should ignore an \`updatedDate\``, async function() {
        const { commenter } = users

        const response = await postPostComments(commenter.session, post.id, {
            content: 'A comment.',
            updatedDate: '2001-01-01T00:00:00.000Z'
        })

        assert.equal(response.status, 201)
        assert.notEqual(response.content.entity.updatedDate, '2001-01-01T00:00:00.000Z')
    })
})
