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
const { addComment, getPostComment, getPostComments, patchPostComment } = require('../../../../lib/postComments')
const { COMMENT_REACTIONS_FEATURE, addCommentReaction } = require('../../../../lib/commentReactions')
const { unsubscribeFromPost, isSubscribedToPost } = require('../../../../lib/postSubscriptions')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../../lib/testUsers')
const { isFeatureEnabled } = require('../../../../lib/system')

// Editing a comment: what changes, and what doesn't.
describe('PATCH /post/:postId/comment/:id', function() {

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

    it(`Should change the comment's content, and return it`, async function() {
        const { author, commenter } = users
        const comment = await addComment(commenter.session, post.id, 'Before the edit.')

        const response = await patchPostComment(commenter.session, post.id, comment.id, {
            id: comment.id,
            content: 'After the edit.'
        })

        assert.equal(response.status, 200)
        assert.equal(response.content.entity.id, comment.id)
        assert.equal(response.content.entity.content, 'After the edit.')

        const readBack = await getPostComment(author.session, post.id, comment.id)
        assert.deepEqual(readBack.content.entity, response.content.entity)
    })

    it(`Should change when it was updated, and nothing else about it`, async function() {
        const { commenter } = users
        const comment = await addComment(commenter.session, post.id, 'Before the edit.')

        const response = await patchPostComment(commenter.session, post.id, comment.id, {
            id: comment.id,
            content: 'After the edit.'
        })

        assert.equal(response.status, 200)
        const edited = response.content.entity
        assert.ok(new Date(edited.updatedDate) > new Date(comment.updatedDate), 'The updated date should be later.')
        assert.deepEqual(edited, {
            ...comment,
            content: 'After the edit.',
            updatedDate: edited.updatedDate
        })
    })

    it(`Should let a comment be edited more than once`, async function() {
        const { commenter } = users
        const comment = await addComment(commenter.session, post.id, 'Before the edits.')
        await patchPostComment(commenter.session, post.id, comment.id, { id: comment.id, content: 'The first edit.' })

        const response = await patchPostComment(commenter.session, post.id, comment.id, {
            id: comment.id,
            content: 'The second edit.'
        })

        assert.equal(response.status, 200)
        assert.equal(response.content.entity.content, 'The second edit.')
    })

    it(`Should leave the comment in its place on the post`, async function() {
        const { author, commenter } = users
        const orderedPost = await createPost(author.session, author.user.id, { visibility: 'public' })
        const first = await addComment(commenter.session, orderedPost.id, 'First.')
        const second = await addComment(commenter.session, orderedPost.id, 'Second.')

        await patchPostComment(commenter.session, orderedPost.id, first.id, { id: first.id, content: 'Still first.' })

        const list = await getPostComments(author.session, orderedPost.id)
        assert.deepEqual(list.content.list, [ first.id, second.id ])
        assert.equal(list.content.dictionary[second.id].content, 'Second.')
    })

    it(`Should NOT change the post's activity`, async function() {
        const { author, commenter } = users
        const comment = await addComment(commenter.session, post.id, 'Before the edit.')
        const postBefore = await getPost(author.session, post.id)

        await patchPostComment(commenter.session, post.id, comment.id, { id: comment.id, content: 'After the edit.' })

        const postAfter = await getPost(author.session, post.id)
        assert.equal(postAfter.content.entity.activity, postBefore.content.entity.activity)
    })

    it(`Should NOT subscribe a user who has unsubscribed from the post`, async function() {
        const { commenter } = users
        const comment = await addComment(commenter.session, post.id, 'Before the edit.')
        await unsubscribeFromPost(commenter.session, post.id)

        await patchPostComment(commenter.session, post.id, comment.id, { id: comment.id, content: 'After the edit.' })

        assert.equal(await isSubscribedToPost(commenter.session, post.id), false)
    })

    it(`Should keep the comment's reactions`, async function(t) {
        const enabled = await isFeatureEnabled(COMMENT_REACTIONS_FEATURE)
        if ( ! enabled ) { t.skip(`${COMMENT_REACTIONS_FEATURE} feature is not enabled`); return }

        const { author, commenter } = users
        const comment = await addComment(commenter.session, post.id, 'Before the edit.')
        const reaction = await addCommentReaction(author.session, post.id, comment.id)

        const response = await patchPostComment(commenter.session, post.id, comment.id, {
            id: comment.id,
            content: 'After the edit.'
        })

        assert.equal(response.status, 200)
        assert.deepEqual(response.content.entity.reactions, [ reaction.id ])
        assert.deepEqual(Object.keys(response.content.relations.commentReactions), [ reaction.id ])
    })

    it(`Should return the post`, async function() {
        const { commenter } = users
        const comment = await addComment(commenter.session, post.id, 'Before the edit.')

        const response = await patchPostComment(commenter.session, post.id, comment.id, {
            id: comment.id,
            content: 'After the edit.'
        })

        assert.equal(response.status, 200)
        assert.deepEqual(Object.keys(response.content.relations.posts), [ post.id ])
    })
})
