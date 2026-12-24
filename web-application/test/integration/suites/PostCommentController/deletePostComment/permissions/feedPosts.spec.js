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

const { initialize } = require('../../../../../lib/authentication')
const { addComment, deletePostComment } = require('../../../../../lib/postComments')
const { createFeedMatrix, deleteFeedMatrix } = require('../../feedMatrix')
const {
    assertCanDelete,
    assertNotAuthorizedToDelete,
    assertCannotFindToDelete
} = require('./assertions')

// ============================================================================
// The delete matrix (documentation/testing/test-cases/PostComment/delete/
// permissions.md) for feed posts, with the posts and users in
// ../../feedMatrix.js.
//
// Only a comment's author can delete it. The post's author and Site moderators
// can't: Site moderators remove a comment by moderating it. Someone who can see
// the post is refused (403 not-authorized). To anyone who can't, the post isn't
// there (404 not-found).
// ============================================================================

describe('DELETE /post/:postId/comment/:id', function() {

    let matrix = null

    before(async function() {
        matrix = await createFeedMatrix()
    })

    after(async function() {
        await deleteFeedMatrix(matrix)
    })

    describe('for PUBLIC posts', function() {

        it(`Should NOT let an unauthenticated visitor delete a comment`, async function() {
            const session = await initialize()

            const response = await deletePostComment(session, matrix.posts.public.id, matrix.comments.public.id)

            assert.equal(response.status, 401)
            assert.equal(response.content?.error?.type, 'not-authenticated')
        })

        it(`Should let the author delete their own comment`, async function() {
            await assertCanDelete(matrix.users.author, matrix.users.author, matrix.posts.public)
        })

        it(`Should NOT let the author delete another user's comment on their post`, async function() {
            const comment = await addComment(matrix.users.friend.session, matrix.posts.public.id, 'A comment by a friend.')
            await assertNotAuthorizedToDelete(matrix.users.author, matrix.users.friend, matrix.posts.public, comment)
        })

        it(`Should let a confirmed friend delete their own comment`, async function() {
            await assertCanDelete(matrix.users.friend, matrix.users.friend, matrix.posts.public)
        })

        it(`Should NOT let a confirmed friend delete another user's comment`, async function() {
            await assertNotAuthorizedToDelete(matrix.users.friend, matrix.users.author, matrix.posts.public, matrix.comments.public)
        })

        it(`Should let a stranger delete their own comment`, async function() {
            await assertCanDelete(matrix.users.stranger, matrix.users.stranger, matrix.posts.public)
        })

        it(`Should NOT let a stranger delete another user's comment`, async function() {
            await assertNotAuthorizedToDelete(matrix.users.stranger, matrix.users.author, matrix.posts.public, matrix.comments.public)
        })

        it(`Should let a user with a pending friend request delete their own comment`, async function() {
            await assertCanDelete(matrix.users.requester, matrix.users.requester, matrix.posts.public)
        })

        it(`Should NOT let a user with a pending friend request delete another user's comment`, async function() {
            await assertNotAuthorizedToDelete(matrix.users.requester, matrix.users.author, matrix.posts.public, matrix.comments.public)
        })

        it(`Should NOT let a user the author has blocked delete another user's comment`, async function() {
            await assertCannotFindToDelete(matrix.users.blocked, matrix.users.author, matrix.posts.public, matrix.comments.public)
        })

        it(`Should NOT let a user who has blocked the author delete another user's comment`, async function() {
            await assertCannotFindToDelete(matrix.users.blocker, matrix.users.author, matrix.posts.public, matrix.comments.public)
        })

        it(`Should let a Site moderator delete their own comment`, async function() {
            await assertCanDelete(matrix.users.siteModerator, matrix.users.siteModerator, matrix.posts.public)
        })

        it(`Should NOT let a Site moderator delete another user's comment`, async function() {
            await assertNotAuthorizedToDelete(matrix.users.siteModerator, matrix.users.author, matrix.posts.public, matrix.comments.public)
        })

        it(`Should NOT let a user who hasn't confirmed their email delete another user's comment`, async function() {
            await assertCannotFindToDelete(matrix.users.unconfirmed, matrix.users.author, matrix.posts.public, matrix.comments.public)
        })
    })

    describe('for PRIVATE posts', function() {

        it(`Should NOT let an unauthenticated visitor delete a comment`, async function() {
            const session = await initialize()

            const response = await deletePostComment(session, matrix.posts.private.id, matrix.comments.private.id)

            assert.equal(response.status, 401)
            assert.equal(response.content?.error?.type, 'not-authenticated')
        })

        it(`Should let the author delete their own comment`, async function() {
            await assertCanDelete(matrix.users.author, matrix.users.author, matrix.posts.private)
        })

        it(`Should NOT let the author delete another user's comment on their post`, async function() {
            const comment = await addComment(matrix.users.friend.session, matrix.posts.private.id, 'A comment by a friend.')
            await assertNotAuthorizedToDelete(matrix.users.author, matrix.users.friend, matrix.posts.private, comment)
        })

        it(`Should let a confirmed friend delete their own comment`, async function() {
            await assertCanDelete(matrix.users.friend, matrix.users.friend, matrix.posts.private)
        })

        it(`Should NOT let a confirmed friend delete another user's comment`, async function() {
            await assertNotAuthorizedToDelete(matrix.users.friend, matrix.users.author, matrix.posts.private, matrix.comments.private)
        })

        it(`Should NOT let a stranger delete another user's comment`, async function() {
            await assertCannotFindToDelete(matrix.users.stranger, matrix.users.author, matrix.posts.private, matrix.comments.private)
        })

        it(`Should NOT let a user with a pending friend request delete another user's comment`, async function() {
            await assertCannotFindToDelete(matrix.users.requester, matrix.users.author, matrix.posts.private, matrix.comments.private)
        })

        it(`Should NOT let a user the author has blocked delete another user's comment`, async function() {
            await assertCannotFindToDelete(matrix.users.blocked, matrix.users.author, matrix.posts.private, matrix.comments.private)
        })

        it(`Should NOT let a user who has blocked the author delete another user's comment`, async function() {
            await assertCannotFindToDelete(matrix.users.blocker, matrix.users.author, matrix.posts.private, matrix.comments.private)
        })

        it(`Should let a Site moderator delete their own comment`, async function() {
            await assertCanDelete(matrix.users.siteModerator, matrix.users.siteModerator, matrix.posts.private)
        })

        it(`Should NOT let a Site moderator delete another user's comment`, async function() {
            await assertNotAuthorizedToDelete(matrix.users.siteModerator, matrix.users.author, matrix.posts.private, matrix.comments.private)
        })

        it(`Should NOT let a user who hasn't confirmed their email delete another user's comment`, async function() {
            await assertCannotFindToDelete(matrix.users.unconfirmed, matrix.users.author, matrix.posts.private, matrix.comments.private)
        })
    })
})
