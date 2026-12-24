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
const { getPostComment } = require('../../../../../lib/postComments')
const { createFeedMatrix, deleteFeedMatrix } = require('../../feedMatrix')
const {
    assertCanReadComment,
    assertCannotReadComment
} = require('./assertions')

// ============================================================================
// The read matrix (documentation/testing/test-cases/PostComment/read/
// permissions.md) for feed posts, with the posts and users in
// ../../feedMatrix.js.
//
// Anyone who can see a post can read a comment on it. To anyone who can't, the
// post isn't there (404 not-found).
// ============================================================================

describe('GET /post/:postId/comment/:id', function() {

    let matrix = null

    before(async function() {
        matrix = await createFeedMatrix()
    })

    after(async function() {
        await deleteFeedMatrix(matrix)
    })

    describe('for PUBLIC posts', function() {

        it(`Should NOT let an unauthenticated visitor read a comment`, async function() {
            const session = await initialize()

            const response = await getPostComment(session, matrix.posts.public.id, matrix.comments.public.id)

            assert.equal(response.status, 401)
            assert.equal(response.content?.error?.type, 'not-authenticated')
        })

        it(`Should let the author read a comment`, async function() {
            await assertCanReadComment(matrix.users.author, matrix.posts.public, matrix.comments.public)
        })

        it(`Should let a confirmed friend read a comment`, async function() {
            await assertCanReadComment(matrix.users.friend, matrix.posts.public, matrix.comments.public)
        })

        it(`Should let a stranger read a comment`, async function() {
            await assertCanReadComment(matrix.users.stranger, matrix.posts.public, matrix.comments.public)
        })

        it(`Should let a user with a pending friend request read a comment`, async function() {
            await assertCanReadComment(matrix.users.requester, matrix.posts.public, matrix.comments.public)
        })

        it(`Should NOT let a user the author has blocked read a comment`, async function() {
            await assertCannotReadComment(matrix.users.blocked, matrix.posts.public, matrix.comments.public)
        })

        it(`Should NOT let a user who has blocked the author read a comment`, async function() {
            await assertCannotReadComment(matrix.users.blocker, matrix.posts.public, matrix.comments.public)
        })

        it(`Should let a Site moderator read a comment`, async function() {
            await assertCanReadComment(matrix.users.siteModerator, matrix.posts.public, matrix.comments.public)
        })

        it(`Should NOT let a user who hasn't confirmed their email read a comment`, async function() {
            await assertCannotReadComment(matrix.users.unconfirmed, matrix.posts.public, matrix.comments.public)
        })
    })

    describe('for PRIVATE posts', function() {

        it(`Should NOT let an unauthenticated visitor read a comment`, async function() {
            const session = await initialize()

            const response = await getPostComment(session, matrix.posts.private.id, matrix.comments.private.id)

            assert.equal(response.status, 401)
            assert.equal(response.content?.error?.type, 'not-authenticated')
        })

        it(`Should let the author read a comment`, async function() {
            await assertCanReadComment(matrix.users.author, matrix.posts.private, matrix.comments.private)
        })

        it(`Should let a confirmed friend read a comment`, async function() {
            await assertCanReadComment(matrix.users.friend, matrix.posts.private, matrix.comments.private)
        })

        it(`Should NOT let a stranger read a comment`, async function() {
            await assertCannotReadComment(matrix.users.stranger, matrix.posts.private, matrix.comments.private)
        })

        it(`Should NOT let a user with a pending friend request read a comment`, async function() {
            await assertCannotReadComment(matrix.users.requester, matrix.posts.private, matrix.comments.private)
        })

        it(`Should NOT let a user the author has blocked read a comment`, async function() {
            await assertCannotReadComment(matrix.users.blocked, matrix.posts.private, matrix.comments.private)
        })

        it(`Should NOT let a user who has blocked the author read a comment`, async function() {
            await assertCannotReadComment(matrix.users.blocker, matrix.posts.private, matrix.comments.private)
        })

        it(`Should let a Site moderator read a comment`, async function() {
            await assertCanReadComment(matrix.users.siteModerator, matrix.posts.private, matrix.comments.private)
        })

        it(`Should NOT let a user who hasn't confirmed their email read a comment`, async function() {
            await assertCannotReadComment(matrix.users.unconfirmed, matrix.posts.private, matrix.comments.private)
        })
    })
})
