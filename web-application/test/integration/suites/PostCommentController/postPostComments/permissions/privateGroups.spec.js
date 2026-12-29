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
    assertCanComment,
    assertCannotComment
} = require('./assertions')

// ============================================================================
// The create matrix (documentation/testing/test-cases/PostComment/create/
// permissions.md) for posts in Private Groups and their subgroups, with the groups
// and users in ../../groupMatrix.js.
//
// Anyone who can see a post can comment on it, whether or not they could post in
// the group. To anyone who can't, the post isn't there (404 not-found).
// ============================================================================

describe('POST /post/:postId/comments', function() {

    let matrix = null

    before(async function() {
        matrix = await createGroupMatrix('Private Groups')
    })

    after(async function() {
        await deleteGroupMatrix(matrix)
    })

    describe('Private Groups', function() {
        const heading = 'Private Groups'

        it(`Should NOT let Non-members comment`, async function() {
            await assertCannotComment(matrix.users.nonMember, matrix.posts[heading])
        })

        it(`Should NOT let invited users comment`, async function() {
            await assertCannotComment(matrix.users.invited, matrix.posts[heading])
        })

        it(`Should NOT let banned members comment`, async function() {
            await assertCannotComment(matrix.users.banned, matrix.posts[heading])
        })

        it(`Should let Members comment`, async function() {
            await assertCanComment(matrix.users.topLevelMember, matrix.posts[heading])
        })

        it(`Should let Group Moderators comment`, async function() {
            await assertCanComment(matrix.users.topLevelModerator, matrix.posts[heading])
        })

        it(`Should let Group Admins comment`, async function() {
            await assertCanComment(matrix.users.topLevelAdmin, matrix.posts[heading])
        })

        it(`Should let Site moderators comment`, async function() {
            await assertCanComment(matrix.users.siteModerator, matrix.posts[heading])
        })
    })

    describe('Open Subgroups of Private Groups', function() {
        const heading = 'Open Subgroups of Private Groups'

        it(`Should NOT let Non-members comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotComment(matrix.users.nonMember, matrix.posts[heading])
        })

        it(`Should NOT let invited users comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotComment(matrix.users.invited, matrix.posts[heading])
        })

        it(`Should NOT let banned members comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotComment(matrix.users.banned, matrix.posts[heading])
        })

        it(`Should let Parent Group Members comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanComment(matrix.users.topLevelMember, matrix.posts[heading])
        })

        it(`Should let Parent Group Moderators comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanComment(matrix.users.topLevelModerator, matrix.posts[heading])
        })

        it(`Should let Parent Group Admins comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanComment(matrix.users.topLevelAdmin, matrix.posts[heading])
        })

        it(`Should let Members comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanComment(matrix.users.subgroupMember, matrix.posts[heading])
        })

        it(`Should let Group Moderators comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanComment(matrix.users.subgroupModerator, matrix.posts[heading])
        })

        it(`Should let Group Admins comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanComment(matrix.users.subgroupAdmin, matrix.posts[heading])
        })

        it(`Should let Site moderators comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanComment(matrix.users.siteModerator, matrix.posts[heading])
        })
    })

    describe('Private Subgroups of Private Groups', function() {
        const heading = 'Private Subgroups of Private Groups'

        it(`Should NOT let Non-members comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotComment(matrix.users.nonMember, matrix.posts[heading])
        })

        it(`Should NOT let invited users comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotComment(matrix.users.invited, matrix.posts[heading])
        })

        it(`Should NOT let banned members comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotComment(matrix.users.banned, matrix.posts[heading])
        })

        it(`Should NOT let Parent Group Members comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotComment(matrix.users.topLevelMember, matrix.posts[heading])
        })

        it(`Should NOT let Parent Group Moderators comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotComment(matrix.users.topLevelModerator, matrix.posts[heading])
        })

        it(`Should let Parent Group Admins comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanComment(matrix.users.topLevelAdmin, matrix.posts[heading])
        })

        it(`Should let Members comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanComment(matrix.users.subgroupMember, matrix.posts[heading])
        })

        it(`Should let Group Moderators comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanComment(matrix.users.subgroupModerator, matrix.posts[heading])
        })

        it(`Should let Group Admins comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanComment(matrix.users.subgroupAdmin, matrix.posts[heading])
        })

        it(`Should let Site moderators comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanComment(matrix.users.siteModerator, matrix.posts[heading])
        })
    })

    describe('Hidden Subgroups of Private Groups', function() {
        const heading = 'Hidden Subgroups of Private Groups'

        it(`Should NOT let Non-members comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotComment(matrix.users.nonMember, matrix.posts[heading])
        })

        it(`Should NOT let invited users comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotComment(matrix.users.invited, matrix.posts[heading])
        })

        it(`Should NOT let banned members comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotComment(matrix.users.banned, matrix.posts[heading])
        })

        it(`Should NOT let Parent Group Members comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotComment(matrix.users.topLevelMember, matrix.posts[heading])
        })

        it(`Should NOT let Parent Group Moderators comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotComment(matrix.users.topLevelModerator, matrix.posts[heading])
        })

        it(`Should let Parent Group Admins comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanComment(matrix.users.topLevelAdmin, matrix.posts[heading])
        })

        it(`Should let Members comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanComment(matrix.users.subgroupMember, matrix.posts[heading])
        })

        it(`Should let Group Moderators comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanComment(matrix.users.subgroupModerator, matrix.posts[heading])
        })

        it(`Should let Group Admins comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanComment(matrix.users.subgroupAdmin, matrix.posts[heading])
        })

        it(`Should let Site moderators comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanComment(matrix.users.siteModerator, matrix.posts[heading])
        })
    })
})
