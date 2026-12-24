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
const { addComment, patchPostComment } = require('../../../../../lib/postComments')
const { createFeedMatrix, deleteFeedMatrix } = require('../../feedMatrix')
const {
    assertCanEditOwnComment,
    assertNotAuthorizedToEdit,
    assertCannotFindToEdit
} = require('./assertions')

// ============================================================================
// The update matrix (documentation/testing/test-cases/PostComment/update/
// permissions.md) for feed posts, with the posts and users in
// ../../feedMatrix.js.
//
// Only a comment's author can edit it: the post's author and Site moderators
// can't. Someone who can see the post is refused (403 not-authorized). To
// anyone who can't, the post isn't there (404 not-found).
// ============================================================================

describe('PATCH /post/:postId/comment/:id', function() {

    let matrix = null

    before(async function() {
        matrix = await createFeedMatrix()
    })

    after(async function() {
        await deleteFeedMatrix(matrix)
    })

    describe('for PUBLIC posts', function() {

        it(`Should NOT let an unauthenticated visitor edit a comment`, async function() {
            const session = await initialize()

            const response = await patchPostComment(session, matrix.posts.public.id, matrix.comments.public.id, {
                id: matrix.comments.public.id,
                content: 'Edited by a visitor.'
            })

            assert.equal(response.status, 401)
            assert.equal(response.content?.error?.type, 'not-authenticated')
        })

        it(`Should let the author edit their own comment`, async function() {
            await assertCanEditOwnComment(matrix.users.author, matrix.posts.public)
        })

        it(`Should NOT let the author edit another user's comment on their post`, async function() {
            const comment = await addComment(matrix.users.friend.session, matrix.posts.public.id, 'A comment by a friend.')
            await assertNotAuthorizedToEdit(matrix.users.author, matrix.users.friend, matrix.posts.public, comment)
        })

        it(`Should let a confirmed friend edit their own comment`, async function() {
            await assertCanEditOwnComment(matrix.users.friend, matrix.posts.public)
        })

        it(`Should NOT let a confirmed friend edit another user's comment`, async function() {
            await assertNotAuthorizedToEdit(matrix.users.friend, matrix.users.author, matrix.posts.public, matrix.comments.public)
        })

        it(`Should let a stranger edit their own comment`, async function() {
            await assertCanEditOwnComment(matrix.users.stranger, matrix.posts.public)
        })

        it(`Should NOT let a stranger edit another user's comment`, async function() {
            await assertNotAuthorizedToEdit(matrix.users.stranger, matrix.users.author, matrix.posts.public, matrix.comments.public)
        })

        it(`Should let a user with a pending friend request edit their own comment`, async function() {
            await assertCanEditOwnComment(matrix.users.requester, matrix.posts.public)
        })

        it(`Should NOT let a user with a pending friend request edit another user's comment`, async function() {
            await assertNotAuthorizedToEdit(matrix.users.requester, matrix.users.author, matrix.posts.public, matrix.comments.public)
        })

        it(`Should NOT let a user the author has blocked edit another user's comment`, async function() {
            await assertCannotFindToEdit(matrix.users.blocked, matrix.users.author, matrix.posts.public, matrix.comments.public)
        })

        it(`Should NOT let a user who has blocked the author edit another user's comment`, async function() {
            await assertCannotFindToEdit(matrix.users.blocker, matrix.users.author, matrix.posts.public, matrix.comments.public)
        })

        it(`Should let a Site moderator edit their own comment`, async function() {
            await assertCanEditOwnComment(matrix.users.siteModerator, matrix.posts.public)
        })

        it(`Should NOT let a Site moderator edit another user's comment`, async function() {
            await assertNotAuthorizedToEdit(matrix.users.siteModerator, matrix.users.author, matrix.posts.public, matrix.comments.public)
        })

        it(`Should NOT let a user who hasn't confirmed their email edit another user's comment`, async function() {
            await assertCannotFindToEdit(matrix.users.unconfirmed, matrix.users.author, matrix.posts.public, matrix.comments.public)
        })
    })

    describe('for PRIVATE posts', function() {

        it(`Should NOT let an unauthenticated visitor edit a comment`, async function() {
            const session = await initialize()

            const response = await patchPostComment(session, matrix.posts.private.id, matrix.comments.private.id, {
                id: matrix.comments.private.id,
                content: 'Edited by a visitor.'
            })

            assert.equal(response.status, 401)
            assert.equal(response.content?.error?.type, 'not-authenticated')
        })

        it(`Should let the author edit their own comment`, async function() {
            await assertCanEditOwnComment(matrix.users.author, matrix.posts.private)
        })

        it(`Should NOT let the author edit another user's comment on their post`, async function() {
            const comment = await addComment(matrix.users.friend.session, matrix.posts.private.id, 'A comment by a friend.')
            await assertNotAuthorizedToEdit(matrix.users.author, matrix.users.friend, matrix.posts.private, comment)
        })

        it(`Should let a confirmed friend edit their own comment`, async function() {
            await assertCanEditOwnComment(matrix.users.friend, matrix.posts.private)
        })

        it(`Should NOT let a confirmed friend edit another user's comment`, async function() {
            await assertNotAuthorizedToEdit(matrix.users.friend, matrix.users.author, matrix.posts.private, matrix.comments.private)
        })

        it(`Should NOT let a stranger edit another user's comment`, async function() {
            await assertCannotFindToEdit(matrix.users.stranger, matrix.users.author, matrix.posts.private, matrix.comments.private)
        })

        it(`Should NOT let a user with a pending friend request edit another user's comment`, async function() {
            await assertCannotFindToEdit(matrix.users.requester, matrix.users.author, matrix.posts.private, matrix.comments.private)
        })

        it(`Should NOT let a user the author has blocked edit another user's comment`, async function() {
            await assertCannotFindToEdit(matrix.users.blocked, matrix.users.author, matrix.posts.private, matrix.comments.private)
        })

        it(`Should NOT let a user who has blocked the author edit another user's comment`, async function() {
            await assertCannotFindToEdit(matrix.users.blocker, matrix.users.author, matrix.posts.private, matrix.comments.private)
        })

        it(`Should let a Site moderator edit their own comment`, async function() {
            await assertCanEditOwnComment(matrix.users.siteModerator, matrix.posts.private)
        })

        it(`Should NOT let a Site moderator edit another user's comment`, async function() {
            await assertNotAuthorizedToEdit(matrix.users.siteModerator, matrix.users.author, matrix.posts.private, matrix.comments.private)
        })

        it(`Should NOT let a user who hasn't confirmed their email edit another user's comment`, async function() {
            await assertCannotFindToEdit(matrix.users.unconfirmed, matrix.users.author, matrix.posts.private, matrix.comments.private)
        })
    })
})
