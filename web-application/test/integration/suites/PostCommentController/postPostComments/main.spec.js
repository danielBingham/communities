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
const { postPostComments, getPostComment, getPostComments } = require('../../../../lib/postComments')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../../lib/testUsers')

// Making a comment, and what comes back.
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

    it(`Should make a comment by the current user, and return it`, async function() {
        const { commenter } = users

        const response = await postPostComments(commenter.session, post.id, { content: 'A new comment.' })

        assert.equal(response.status, 201)
        const comment = response.content.entity
        assert.equal(comment.userId, commenter.user.id)
        assert.equal(comment.postId, post.id)
        assert.equal(comment.content, 'A new comment.')
        assert.equal(comment.siteModerationId, null)
        assert.equal(comment.groupModerationId, null)
        assert.deepEqual(comment.reactions, [])
        assert.ok(comment.createdDate, 'The comment should have a created date.')
        assert.ok(comment.updatedDate, 'The comment should have an updated date.')
    })

    it(`Should save the comment, for others to read`, async function() {
        const { author, commenter } = users

        const response = await postPostComments(commenter.session, post.id, { content: 'A saved comment.' })
        assert.equal(response.status, 201)

        const readBack = await getPostComment(author.session, post.id, response.content.entity.id)
        assert.equal(readBack.status, 200)
        assert.deepEqual(readBack.content.entity, response.content.entity)
    })

    it(`Should add the comment to the post's comments`, async function() {
        const { author, commenter } = users

        const response = await postPostComments(commenter.session, post.id, { content: 'A comment on the post.' })
        assert.equal(response.status, 201)

        const commentId = response.content.entity.id
        assert.ok(response.content.relations.posts[post.id].comments.includes(commentId))

        const postResponse = await getPost(author.session, post.id)
        assert.ok(postResponse.content.entity.comments.includes(commentId))
    })

    it(`Should let a user comment on the same post more than once`, async function() {
        const { author, commenter } = users
        const ownPost = await createPost(author.session, author.user.id, { visibility: 'public' })

        const first = await postPostComments(commenter.session, ownPost.id, { content: 'The same words.' })
        const second = await postPostComments(commenter.session, ownPost.id, { content: 'The same words.' })

        assert.equal(first.status, 201)
        assert.equal(second.status, 201)
        const list = await getPostComments(author.session, ownPost.id)
        assert.deepEqual(list.content.list, [ first.content.entity.id, second.content.entity.id ])
    })

    it(`Should keep the comment's text exactly as it was sent`, async function() {
        const content = `  Leading spaces, "quotes", <b>markup</b>, 'apostrophes'; -- and\n\nnew lines, émojis 🌱, 日本語.  `

        const response = await postPostComments(users.commenter.session, post.id, { content: content })

        assert.equal(response.status, 201)
        assert.equal(response.content.entity.content, content)
    })

    it(`Should return only the current user's subscription to the post`, async function() {
        const { commenter } = users

        const response = await postPostComments(commenter.session, post.id, { content: 'A comment.' })

        assert.equal(response.status, 201)
        // The author has one too.
        const subscriptions = Object.values(response.content.relations.postSubscriptions)
        assert.equal(subscriptions.length, 1)
        assert.equal(subscriptions[0].userId, commenter.user.id)
    })
})
