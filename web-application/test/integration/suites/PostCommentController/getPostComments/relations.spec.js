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
const { COMMENT_REACTIONS_FEATURE, addCommentReaction } = require('../../../../lib/commentReactions')
const { flagForSite } = require('../../../../lib/siteModerations')
const { subscribeToPost } = require('../../../../lib/postSubscriptions')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../../lib/testUsers')
const { isFeatureEnabled } = require('../../../../lib/system')

// The entities that come back with a post's comments. That reactions from
// blocked users are left out is covered in
// ../../CommentReactionController/relations.spec.js.
describe('GET /post/:postId/comments', function() {

    let users = null
    let post = null
    let comment = null

    before(async function() {
        await createSuiteUsers({
            'author': { name: 'Test Author' },
            'commenter': { name: 'Test Commenter' },
            'subscriber': { name: 'Test Subscriber' },
            'viewer': { name: 'Test Viewer' }
        })
        users = {
            author: await loginAs('author'),
            commenter: await loginAs('commenter'),
            subscriber: await loginAs('subscriber'),
            viewer: await loginAs('viewer')
        }
        const { author, commenter } = users

        post = await createPost(author.session, author.user.id, { visibility: 'public' })
        comment = await addComment(commenter.session, post.id, 'A comment with relations.')
    })

    after(async function() {
        await deleteSuiteUsers()
    })

    it(`Should return the post`, async function() {
        const response = await getPostComments(users.viewer.session, post.id)

        assert.equal(response.status, 200)
        assert.deepEqual(Object.keys(response.content.relations.posts), [ post.id ])
        assert.equal(response.content.relations.posts[post.id].content, post.content)
    })

    it(`Should return the user's own subscription to the post`, async function() {
        const { subscriber } = users
        const subscription = await subscribeToPost(subscriber.session, subscriber.user.id, post.id)

        const response = await getPostComments(subscriber.session, post.id)

        assert.equal(response.status, 200)
        assert.deepEqual(Object.keys(response.content.relations.postSubscriptions), [ subscription.id ])
    })

    it(`Should NOT return other users' subscriptions to the post`, async function() {
        // The author and the commenter are both subscribed.
        const response = await getPostComments(users.viewer.session, post.id)

        assert.equal(response.status, 200)
        assert.deepEqual(response.content.relations.postSubscriptions, {})
    })

    it(`Should return the comments' reactions`, async function(t) {
        const enabled = await isFeatureEnabled(COMMENT_REACTIONS_FEATURE)
        if ( ! enabled ) { t.skip(`${COMMENT_REACTIONS_FEATURE} feature is not enabled`); return }

        const { author, viewer } = users
        const reaction = await addCommentReaction(author.session, post.id, comment.id)

        const response = await getPostComments(viewer.session, post.id)

        assert.equal(response.status, 200)
        assert.deepEqual(response.content.dictionary[comment.id].reactions, [ reaction.id ])
        assert.deepEqual(Object.keys(response.content.relations.commentReactions), [ reaction.id ])
    })

    it(`Should return the comments' site moderations`, async function() {
        const { author, commenter, viewer } = users
        const flaggedComment = await addComment(commenter.session, post.id, 'A flagged comment.')
        const moderation = await flagForSite(author.session, author.user.id, post.id, flaggedComment.id)

        const response = await getPostComments(viewer.session, post.id)

        assert.equal(response.status, 200)
        assert.equal(response.content.dictionary[flaggedComment.id].siteModerationId, moderation.id)
        assert.equal(response.content.relations.siteModerations[moderation.id]?.status, 'flagged')
    })
})
