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
const { postPostComments } = require('../../../../../lib/postComments')
const { createFeedMatrix, deleteFeedMatrix } = require('../../feedMatrix')
const {
    assertCanComment,
    assertCannotComment
} = require('./assertions')

// ============================================================================
// The create matrix (documentation/testing/test-cases/PostComment/create/
// permissions.md) for feed posts, with the posts and users in
// ../../feedMatrix.js.
//
// Anyone who can see a post can comment on it. To anyone who can't, the post
// isn't there (404 not-found).
// ============================================================================

describe('POST /post/:postId/comments', function() {

    let matrix = null

    before(async function() {
        matrix = await createFeedMatrix()
    })

    after(async function() {
        await deleteFeedMatrix(matrix)
    })

    describe('for PUBLIC posts', function() {

        it(`Should NOT let an unauthenticated visitor comment`, async function() {
            const session = await initialize()

            const response = await postPostComments(session, matrix.posts.public.id, { content: 'Can I comment?' })

            assert.equal(response.status, 401)
            assert.equal(response.content?.error?.type, 'not-authenticated')
        })

        it(`Should let the author comment`, async function() {
            await assertCanComment(matrix.users.author, matrix.posts.public)
        })

        it(`Should let a confirmed friend comment`, async function() {
            await assertCanComment(matrix.users.friend, matrix.posts.public)
        })

        it(`Should let a stranger comment`, async function() {
            await assertCanComment(matrix.users.stranger, matrix.posts.public)
        })

        it(`Should let a user with a pending friend request comment`, async function() {
            await assertCanComment(matrix.users.requester, matrix.posts.public)
        })

        it(`Should NOT let a user the author has blocked comment`, async function() {
            await assertCannotComment(matrix.users.blocked, matrix.posts.public)
        })

        it(`Should NOT let a user who has blocked the author comment`, async function() {
            await assertCannotComment(matrix.users.blocker, matrix.posts.public)
        })

        it(`Should let a Site moderator comment`, async function() {
            await assertCanComment(matrix.users.siteModerator, matrix.posts.public)
        })

        it(`Should NOT let a user who hasn't confirmed their email comment`, async function() {
            await assertCannotComment(matrix.users.unconfirmed, matrix.posts.public)
        })
    })

    describe('for PRIVATE posts', function() {

        it(`Should NOT let an unauthenticated visitor comment`, async function() {
            const session = await initialize()

            const response = await postPostComments(session, matrix.posts.private.id, { content: 'Can I comment?' })

            assert.equal(response.status, 401)
            assert.equal(response.content?.error?.type, 'not-authenticated')
        })

        it(`Should let the author comment`, async function() {
            await assertCanComment(matrix.users.author, matrix.posts.private)
        })

        it(`Should let a confirmed friend comment`, async function() {
            await assertCanComment(matrix.users.friend, matrix.posts.private)
        })

        it(`Should NOT let a stranger comment`, async function() {
            await assertCannotComment(matrix.users.stranger, matrix.posts.private)
        })

        it(`Should NOT let a user with a pending friend request comment`, async function() {
            await assertCannotComment(matrix.users.requester, matrix.posts.private)
        })

        it(`Should NOT let a user the author has blocked comment`, async function() {
            await assertCannotComment(matrix.users.blocked, matrix.posts.private)
        })

        it(`Should NOT let a user who has blocked the author comment`, async function() {
            await assertCannotComment(matrix.users.blocker, matrix.posts.private)
        })

        it(`Should let a Site moderator comment`, async function() {
            await assertCanComment(matrix.users.siteModerator, matrix.posts.private)
        })

        it(`Should NOT let a user who hasn't confirmed their email comment`, async function() {
            await assertCannotComment(matrix.users.unconfirmed, matrix.posts.private)
        })
    })
})
