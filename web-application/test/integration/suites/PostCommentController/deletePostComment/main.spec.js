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
const { addComment, getPostComments, deletePostComment } = require('../../../../lib/postComments')
const { COMMENT_REACTIONS_FEATURE, addCommentReaction } = require('../../../../lib/commentReactions')
const { isSubscribedToPost } = require('../../../../lib/postSubscriptions')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../../lib/testUsers')
const { isFeatureEnabled } = require('../../../../lib/system')

// Deleting a comment, and what's left. Each test makes a post of its own.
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

    it(`Should delete the comment`, async function() {
        const { author, commenter } = users
        const post = await createPost(author.session, author.user.id, { visibility: 'public' })
        const comment = await addComment(commenter.session, post.id, 'Delete me.')

        const response = await deletePostComment(commenter.session, post.id, comment.id)

        assert.equal(response.status, 200)
        assert.deepEqual(response.content.entity, {})

        const list = await getPostComments(author.session, post.id)
        assert.deepEqual(list.content.list, [])
        assert.deepEqual(list.content.dictionary, {})

        const postResponse = await getPost(author.session, post.id)
        assert.deepEqual(postResponse.content.entity.comments, [])
    })

    it(`Should return the post, without the comment`, async function() {
        const { author, commenter } = users
        const post = await createPost(author.session, author.user.id, { visibility: 'public' })
        const deletedComment = await addComment(commenter.session, post.id, 'Delete me.')
        const keptComment = await addComment(author.session, post.id, 'Keep me.')

        const response = await deletePostComment(commenter.session, post.id, deletedComment.id)

        assert.equal(response.status, 200)
        assert.deepEqual(Object.keys(response.content.relations.posts), [ post.id ])
        assert.deepEqual(response.content.relations.posts[post.id].comments, [ keptComment.id ])
    })

    it(`Should leave the post's other comments`, async function() {
        const { author, commenter } = users
        const post = await createPost(author.session, author.user.id, { visibility: 'public' })
        const first = await addComment(commenter.session, post.id, 'First.')
        const second = await addComment(commenter.session, post.id, 'Second.')
        const third = await addComment(author.session, post.id, 'Third.')

        await deletePostComment(commenter.session, post.id, second.id)

        const list = await getPostComments(author.session, post.id)
        assert.deepEqual(list.content.list, [ first.id, third.id ])
    })

    it(`Should delete a comment with reactions`, async function(t) {
        const enabled = await isFeatureEnabled(COMMENT_REACTIONS_FEATURE)
        if ( ! enabled ) { t.skip(`${COMMENT_REACTIONS_FEATURE} feature is not enabled`); return }

        const { author, commenter } = users
        const post = await createPost(author.session, author.user.id, { visibility: 'public' })
        const comment = await addComment(commenter.session, post.id, 'Like me, then delete me.')
        await addCommentReaction(author.session, post.id, comment.id)

        const response = await deletePostComment(commenter.session, post.id, comment.id)

        assert.equal(response.status, 200)
        const list = await getPostComments(author.session, post.id)
        assert.deepEqual(list.content.list, [])
        assert.deepEqual(list.content.relations.commentReactions, {})
    })

    it(`Should leave the commenter subscribed to the post`, async function() {
        const { author, commenter } = users
        const post = await createPost(author.session, author.user.id, { visibility: 'public' })
        const comment = await addComment(commenter.session, post.id, 'Delete me.')

        await deletePostComment(commenter.session, post.id, comment.id)

        assert.equal(await isSubscribedToPost(commenter.session, post.id), true)
    })
})
