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
const { createSuiteUsers, deleteSuiteUsers } = require('../../../../lib/testUsers')

// Reading the comments on a post: which come back, in what order, and what
// the response says about them. Each test makes a post of its own.
describe('GET /post/:postId/comments', function() {

    let users = null

    before(async function() {
        await createSuiteUsers({
            'author': { name: 'Test Author' },
            'commenter': { name: 'Test Commenter' },
            'viewer': { name: 'Test Viewer' }
        })
        users = {
            author: await loginAs('author'),
            commenter: await loginAs('commenter'),
            viewer: await loginAs('viewer')
        }
    })

    after(async function() {
        await deleteSuiteUsers()
    })

    it(`Should return the comments on the post in the order they were made`, async function() {
        const { author, commenter, viewer } = users
        const post = await createPost(author.session, author.user.id, { visibility: 'public' })
        const first = await addComment(commenter.session, post.id, 'First.')
        const second = await addComment(author.session, post.id, 'Second.')
        const third = await addComment(commenter.session, post.id, 'Third.')

        const response = await getPostComments(viewer.session, post.id)

        assert.equal(response.status, 200)
        assert.deepEqual(response.content.list, [ first.id, second.id, third.id ])
        assert.equal(Object.keys(response.content.dictionary).length, 3)
    })

    it(`Should return each comment with all of its fields`, async function() {
        const { author, commenter, viewer } = users
        const post = await createPost(author.session, author.user.id, { visibility: 'public' })
        const comment = await addComment(commenter.session, post.id, 'The whole comment.')

        const response = await getPostComments(viewer.session, post.id)

        assert.equal(response.status, 200)
        assert.deepEqual(response.content.dictionary[comment.id], {
            id: comment.id,
            userId: commenter.user.id,
            postId: post.id,
            content: 'The whole comment.',
            siteModerationId: null,
            groupModerationId: null,
            createdDate: comment.createdDate,
            updatedDate: comment.updatedDate,
            reactions: []
        })
    })

    it(`Should return an empty list for a post without comments`, async function() {
        const { author, viewer } = users
        const post = await createPost(author.session, author.user.id, { visibility: 'public' })

        const response = await getPostComments(viewer.session, post.id)

        assert.equal(response.status, 200)
        assert.deepEqual(response.content.list, [])
        assert.deepEqual(response.content.dictionary, {})
        assert.equal(Number(response.content.meta.count), 0)
        assert.equal(response.content.meta.numberOfPages, 0)
    })

    it(`Should leave out the comments on other posts`, async function() {
        const { author, commenter, viewer } = users
        const post = await createPost(author.session, author.user.id, { visibility: 'public' })
        const otherPost = await createPost(author.session, author.user.id, { visibility: 'public' })
        const comment = await addComment(commenter.session, post.id, 'On the post.')
        await addComment(commenter.session, otherPost.id, 'On the other post.')

        const response = await getPostComments(viewer.session, post.id)

        assert.equal(response.status, 200)
        assert.deepEqual(response.content.list, [ comment.id ])
    })

    describe('for a post with more than a page of comments', function() {

        let post = null

        // A page is 20 comments (PostCommentDAO).
        const COMMENTS = 22

        before(async function() {
            const { author, commenter } = users
            post = await createPost(author.session, author.user.id, { visibility: 'public' })
            for (let number = 1; number <= COMMENTS; number++) {
                await addComment(commenter.session, post.id, `Comment ${number}.`)
            }
        })

        it(`Should count all of the comments`, async function() {
            const response = await getPostComments(users.viewer.session, post.id)

            assert.equal(response.status, 200)
            // The count comes from the database as a string.
            assert.equal(Number(response.content.meta.count), COMMENTS)
        })

        // See documentation/issues/bug/PostComment/
        // a-posts-comments-arent-paged-but-say-they-are.md
        it(`Should say how many pages the list it returns is split into`, {
            todo: `Every comment comes back at once, but the meta describes the first of two pages.`
        }, async function() {
            const response = await getPostComments(users.viewer.session, post.id)

            assert.equal(response.status, 200)
            const { list, meta } = response.content

            // Whichever way it's fixed: either it's all one page, or the
            // list is only the first of them.
            if ( meta.numberOfPages === 1 ) {
                assert.equal(list.length, COMMENTS)
            } else {
                assert.equal(list.length, meta.pageSize)
            }
        })
    })
})
