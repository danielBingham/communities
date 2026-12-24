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
    assertCanReadComments,
    assertCannotReadComments
} = require('./assertions')

// ============================================================================
// The read matrix (documentation/testing/test-cases/PostComment/read/
// permissions.md) for posts in Public Groups and their subgroups, with the groups
// and users in ../../groupMatrix.js.
//
// Anyone who can see a post can read the comments on it. To anyone who can't,
// the post isn't there (404 not-found).
// ============================================================================

describe('GET /post/:postId/comments', function() {

    let matrix = null

    before(async function() {
        matrix = await createGroupMatrix('Public Groups')
    })

    after(async function() {
        await deleteGroupMatrix(matrix)
    })

    describe('Public Groups', function() {
        const heading = 'Public Groups'

        it(`Should let Non-members read the comments`, async function() {
            await assertCanReadComments(matrix.users.nonMember, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let invited users read the comments`, async function() {
            await assertCanReadComments(matrix.users.invited, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let banned members read the comments`, async function() {
            await assertCannotReadComments(matrix.users.banned, matrix.posts[heading])
        })

        it(`Should let Members read the comments`, async function() {
            await assertCanReadComments(matrix.users.topLevelMember, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Group Moderators read the comments`, async function() {
            await assertCanReadComments(matrix.users.topLevelModerator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Group Admins read the comments`, async function() {
            await assertCanReadComments(matrix.users.topLevelAdmin, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Site moderators read the comments`, async function() {
            await assertCanReadComments(matrix.users.siteModerator, matrix.posts[heading], matrix.comments[heading])
        })
    })

    describe('Public Subgroups of Public Groups', function() {
        const heading = 'Public Subgroups of Public Groups'

        it(`Should let Non-members read the comments`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanReadComments(matrix.users.nonMember, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let invited users read the comments`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanReadComments(matrix.users.invited, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let banned members read the comments`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotReadComments(matrix.users.banned, matrix.posts[heading])
        })

        it(`Should let Parent Group Members read the comments`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanReadComments(matrix.users.topLevelMember, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Parent Group Moderators read the comments`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanReadComments(matrix.users.topLevelModerator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Parent Group Admins read the comments`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanReadComments(matrix.users.topLevelAdmin, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Members read the comments`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanReadComments(matrix.users.subgroupMember, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Group Moderators read the comments`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanReadComments(matrix.users.subgroupModerator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Group Admins read the comments`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanReadComments(matrix.users.subgroupAdmin, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Site moderators read the comments`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanReadComments(matrix.users.siteModerator, matrix.posts[heading], matrix.comments[heading])
        })
    })

    describe('Private Subgroups of Public Groups', function() {
        const heading = 'Private Subgroups of Public Groups'

        it(`Should NOT let Non-members read the comments`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotReadComments(matrix.users.nonMember, matrix.posts[heading])
        })

        it(`Should NOT let invited users read the comments`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotReadComments(matrix.users.invited, matrix.posts[heading])
        })

        it(`Should NOT let banned members read the comments`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotReadComments(matrix.users.banned, matrix.posts[heading])
        })

        it(`Should NOT let Parent Group Members read the comments`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotReadComments(matrix.users.topLevelMember, matrix.posts[heading])
        })

        it(`Should NOT let Parent Group Moderators read the comments`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotReadComments(matrix.users.topLevelModerator, matrix.posts[heading])
        })

        it(`Should let Parent Group Admins read the comments`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanReadComments(matrix.users.topLevelAdmin, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Members read the comments`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanReadComments(matrix.users.subgroupMember, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Group Moderators read the comments`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanReadComments(matrix.users.subgroupModerator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Group Admins read the comments`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanReadComments(matrix.users.subgroupAdmin, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Site moderators read the comments`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanReadComments(matrix.users.siteModerator, matrix.posts[heading], matrix.comments[heading])
        })
    })

    describe('Hidden Subgroups of Public Groups', function() {
        const heading = 'Hidden Subgroups of Public Groups'

        it(`Should NOT let Non-members read the comments`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotReadComments(matrix.users.nonMember, matrix.posts[heading])
        })

        it(`Should NOT let invited users read the comments`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotReadComments(matrix.users.invited, matrix.posts[heading])
        })

        it(`Should NOT let banned members read the comments`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotReadComments(matrix.users.banned, matrix.posts[heading])
        })

        it(`Should NOT let Parent Group Members read the comments`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotReadComments(matrix.users.topLevelMember, matrix.posts[heading])
        })

        it(`Should NOT let Parent Group Moderators read the comments`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotReadComments(matrix.users.topLevelModerator, matrix.posts[heading])
        })

        it(`Should let Parent Group Admins read the comments`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanReadComments(matrix.users.topLevelAdmin, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Members read the comments`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanReadComments(matrix.users.subgroupMember, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Group Moderators read the comments`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanReadComments(matrix.users.subgroupModerator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Group Admins read the comments`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanReadComments(matrix.users.subgroupAdmin, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Site moderators read the comments`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanReadComments(matrix.users.siteModerator, matrix.posts[heading], matrix.comments[heading])
        })
    })
})
