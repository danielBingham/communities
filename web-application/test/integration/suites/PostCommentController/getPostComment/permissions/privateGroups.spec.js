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

const { SUBGROUPS_FEATURE, createGroupMatrix, deleteGroupMatrix } = require('../../groupMatrix')
const {
    assertCanReadComment,
    assertCannotReadComment
} = require('./assertions')

// ============================================================================
// The read matrix (documentation/testing/test-cases/PostComment/read/
// permissions.md) for posts in Private Groups and their subgroups, with the groups
// and users in ../../groupMatrix.js.
//
// Anyone who can see a post can read a comment on it. To anyone who can't, the
// post isn't there (404 not-found).
// ============================================================================

describe('GET /post/:postId/comment/:id', function() {

    let matrix = null

    before(async function() {
        matrix = await createGroupMatrix('Private Groups')
    })

    after(async function() {
        await deleteGroupMatrix(matrix)
    })

    describe('Private Groups', function() {
        const heading = 'Private Groups'

        it(`Should NOT let Non-members read a comment`, async function() {
            await assertCannotReadComment(matrix.users.nonMember, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let invited users read a comment`, async function() {
            await assertCannotReadComment(matrix.users.invited, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let banned members read a comment`, async function() {
            await assertCannotReadComment(matrix.users.banned, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Members read a comment`, async function() {
            await assertCanReadComment(matrix.users.topLevelMember, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Group Moderators read a comment`, async function() {
            await assertCanReadComment(matrix.users.topLevelModerator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Group Admins read a comment`, async function() {
            await assertCanReadComment(matrix.users.topLevelAdmin, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Site moderators read a comment`, async function() {
            await assertCanReadComment(matrix.users.siteModerator, matrix.posts[heading], matrix.comments[heading])
        })
    })

    describe('Open Subgroups of Private Groups', function() {
        const heading = 'Open Subgroups of Private Groups'

        it(`Should NOT let Non-members read a comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotReadComment(matrix.users.nonMember, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let invited users read a comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotReadComment(matrix.users.invited, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let banned members read a comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotReadComment(matrix.users.banned, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Parent Group Members read a comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanReadComment(matrix.users.topLevelMember, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Parent Group Moderators read a comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanReadComment(matrix.users.topLevelModerator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Parent Group Admins read a comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanReadComment(matrix.users.topLevelAdmin, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Members read a comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanReadComment(matrix.users.subgroupMember, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Group Moderators read a comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanReadComment(matrix.users.subgroupModerator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Group Admins read a comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanReadComment(matrix.users.subgroupAdmin, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Site moderators read a comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanReadComment(matrix.users.siteModerator, matrix.posts[heading], matrix.comments[heading])
        })
    })

    describe('Private Subgroups of Private Groups', function() {
        const heading = 'Private Subgroups of Private Groups'

        it(`Should NOT let Non-members read a comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotReadComment(matrix.users.nonMember, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let invited users read a comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotReadComment(matrix.users.invited, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let banned members read a comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotReadComment(matrix.users.banned, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let Parent Group Members read a comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotReadComment(matrix.users.topLevelMember, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let Parent Group Moderators read a comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotReadComment(matrix.users.topLevelModerator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Parent Group Admins read a comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanReadComment(matrix.users.topLevelAdmin, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Members read a comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanReadComment(matrix.users.subgroupMember, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Group Moderators read a comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanReadComment(matrix.users.subgroupModerator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Group Admins read a comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanReadComment(matrix.users.subgroupAdmin, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Site moderators read a comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanReadComment(matrix.users.siteModerator, matrix.posts[heading], matrix.comments[heading])
        })
    })

    describe('Hidden Subgroups of Private Groups', function() {
        const heading = 'Hidden Subgroups of Private Groups'

        it(`Should NOT let Non-members read a comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotReadComment(matrix.users.nonMember, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let invited users read a comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotReadComment(matrix.users.invited, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let banned members read a comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotReadComment(matrix.users.banned, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let Parent Group Members read a comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotReadComment(matrix.users.topLevelMember, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let Parent Group Moderators read a comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotReadComment(matrix.users.topLevelModerator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Parent Group Admins read a comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanReadComment(matrix.users.topLevelAdmin, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Members read a comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanReadComment(matrix.users.subgroupMember, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Group Moderators read a comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanReadComment(matrix.users.subgroupModerator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Group Admins read a comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanReadComment(matrix.users.subgroupAdmin, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Site moderators read a comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanReadComment(matrix.users.siteModerator, matrix.posts[heading], matrix.comments[heading])
        })
    })
})
