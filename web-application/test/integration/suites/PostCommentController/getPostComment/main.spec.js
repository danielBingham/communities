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
const { addComment, getPostComment } = require('../../../../lib/postComments')
const { COMMENT_REACTIONS_FEATURE, addCommentReaction } = require('../../../../lib/commentReactions')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../../lib/testUsers')
const { isFeatureEnabled } = require('../../../../lib/system')

// Reading one comment, and the entities that come back with it.
describe('GET /post/:postId/comment/:id', function() {

    let users = null
    let post = null
    let comment = null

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
        const { author, commenter } = users

        post = await createPost(author.session, author.user.id, { visibility: 'public' })
        comment = await addComment(commenter.session, post.id, 'The whole comment.')
    })

    after(async function() {
        await deleteSuiteUsers()
    })

    it(`Should return the comment with all of its fields`, async function() {
        const response = await getPostComment(users.viewer.session, post.id, comment.id)

        assert.equal(response.status, 200)
        assert.deepEqual(response.content.entity, {
            id: comment.id,
            userId: users.commenter.user.id,
            postId: post.id,
            content: 'The whole comment.',
            siteModerationId: null,
            groupModerationId: null,
            createdDate: comment.createdDate,
            updatedDate: comment.updatedDate,
            reactions: []
        })
    })

    it(`Should return the post`, async function() {
        const response = await getPostComment(users.viewer.session, post.id, comment.id)

        assert.equal(response.status, 200)
        assert.deepEqual(Object.keys(response.content.relations.posts), [ post.id ])
    })

    it(`Should return the user's own subscription to the post`, async function() {
        // Commenting subscribed them.
        const response = await getPostComment(users.commenter.session, post.id, comment.id)

        assert.equal(response.status, 200)
        const subscriptions = Object.values(response.content.relations.postSubscriptions)
        assert.equal(subscriptions.length, 1)
        assert.equal(subscriptions[0].userId, users.commenter.user.id)
    })

    it(`Should NOT return other users' subscriptions to the post`, async function() {
        const response = await getPostComment(users.viewer.session, post.id, comment.id)

        assert.equal(response.status, 200)
        assert.deepEqual(response.content.relations.postSubscriptions, {})
    })

    it(`Should return the comment's reactions`, async function(t) {
        const enabled = await isFeatureEnabled(COMMENT_REACTIONS_FEATURE)
        if ( ! enabled ) { t.skip(`${COMMENT_REACTIONS_FEATURE} feature is not enabled`); return }

        const { author, commenter, viewer } = users
        const likedComment = await addComment(commenter.session, post.id, 'A comment to like.')
        const reaction = await addCommentReaction(author.session, post.id, likedComment.id)

        const response = await getPostComment(viewer.session, post.id, likedComment.id)

        assert.equal(response.status, 200)
        assert.deepEqual(response.content.entity.reactions, [ reaction.id ])
        assert.deepEqual(Object.keys(response.content.relations.commentReactions), [ reaction.id ])
    })
})
