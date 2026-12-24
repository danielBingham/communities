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
    assertCanDelete,
    assertNotAuthorizedToDelete,
    assertCannotFindToDelete
} = require('./assertions')

// ============================================================================
// The delete matrix (documentation/testing/test-cases/PostComment/delete/
// permissions.md) for posts in Public Groups and their subgroups, with the groups
// and users in ../../groupMatrix.js.
//
// A comment's author can delete it, and so can anyone who can moderate the
// group: its Group Moderators and Admins, its Parent Group's Admins, and Site
// moderators. Anyone else who can see the post is refused (403
// not-authorized). To anyone who can't, the post isn't there (404 not-found).
// ============================================================================

describe('DELETE /post/:postId/comment/:id', function() {

    let matrix = null

    before(async function() {
        matrix = await createGroupMatrix('Public Groups')
    })

    after(async function() {
        await deleteGroupMatrix(matrix)
    })

    describe('Public Groups', function() {
        const heading = 'Public Groups'

        it(`Should let Non-members delete their own comments`, async function() {
            await assertCanDelete(matrix.users.nonMember, matrix.users.nonMember, matrix.posts[heading])
        })

        it(`Should NOT let Non-members delete another user's comment`, async function() {
            await assertNotAuthorizedToDelete(matrix.users.nonMember, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let invited users delete another user's comment`, async function() {
            await assertNotAuthorizedToDelete(matrix.users.invited, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let banned members delete another user's comment`, async function() {
            await assertCannotFindToDelete(matrix.users.banned, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Members delete their own comments`, async function() {
            await assertCanDelete(matrix.users.topLevelMember, matrix.users.topLevelMember, matrix.posts[heading])
        })

        it(`Should NOT let Members delete another user's comment`, async function() {
            await assertNotAuthorizedToDelete(matrix.users.topLevelMember, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Group Moderators delete another user's comment`, async function() {
            await assertCanDelete(matrix.users.topLevelModerator, matrix.users.creator, matrix.posts[heading])
        })

        it(`Should let Group Admins delete another user's comment`, async function() {
            await assertCanDelete(matrix.users.topLevelAdmin, matrix.users.creator, matrix.posts[heading])
        })

        it(`Should let Site moderators delete another user's comment`, async function() {
            await assertCanDelete(matrix.users.siteModerator, matrix.users.creator, matrix.posts[heading])
        })
    })

    describe('Public Subgroups of Public Groups', function() {
        const heading = 'Public Subgroups of Public Groups'

        it(`Should let Non-members delete their own comments`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanDelete(matrix.users.nonMember, matrix.users.nonMember, matrix.posts[heading])
        })

        it(`Should NOT let Non-members delete another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertNotAuthorizedToDelete(matrix.users.nonMember, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let invited users delete another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertNotAuthorizedToDelete(matrix.users.invited, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let banned members delete another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotFindToDelete(matrix.users.banned, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Parent Group Members delete their own comments`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanDelete(matrix.users.topLevelMember, matrix.users.topLevelMember, matrix.posts[heading])
        })

        it(`Should NOT let Parent Group Members delete another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertNotAuthorizedToDelete(matrix.users.topLevelMember, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let Parent Group Moderators delete another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertNotAuthorizedToDelete(matrix.users.topLevelModerator, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Parent Group Admins delete another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanDelete(matrix.users.topLevelAdmin, matrix.users.creator, matrix.posts[heading])
        })

        it(`Should let Members delete their own comments`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanDelete(matrix.users.subgroupMember, matrix.users.subgroupMember, matrix.posts[heading])
        })

        it(`Should NOT let Members delete another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertNotAuthorizedToDelete(matrix.users.subgroupMember, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Group Moderators delete another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanDelete(matrix.users.subgroupModerator, matrix.users.creator, matrix.posts[heading])
        })

        it(`Should let Group Admins delete another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanDelete(matrix.users.subgroupAdmin, matrix.users.creator, matrix.posts[heading])
        })

        it(`Should let Site moderators delete another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanDelete(matrix.users.siteModerator, matrix.users.creator, matrix.posts[heading])
        })
    })

    describe('Private Subgroups of Public Groups', function() {
        const heading = 'Private Subgroups of Public Groups'

        it(`Should NOT let Non-members delete another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotFindToDelete(matrix.users.nonMember, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let invited users delete another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotFindToDelete(matrix.users.invited, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let banned members delete another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotFindToDelete(matrix.users.banned, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let Parent Group Members delete another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotFindToDelete(matrix.users.topLevelMember, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let Parent Group Moderators delete another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotFindToDelete(matrix.users.topLevelModerator, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Parent Group Admins delete another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanDelete(matrix.users.topLevelAdmin, matrix.users.creator, matrix.posts[heading])
        })

        it(`Should let Members delete their own comments`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanDelete(matrix.users.subgroupMember, matrix.users.subgroupMember, matrix.posts[heading])
        })

        it(`Should NOT let Members delete another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertNotAuthorizedToDelete(matrix.users.subgroupMember, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Group Moderators delete another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanDelete(matrix.users.subgroupModerator, matrix.users.creator, matrix.posts[heading])
        })

        it(`Should let Group Admins delete another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanDelete(matrix.users.subgroupAdmin, matrix.users.creator, matrix.posts[heading])
        })

        it(`Should let Site moderators delete another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanDelete(matrix.users.siteModerator, matrix.users.creator, matrix.posts[heading])
        })
    })

    describe('Hidden Subgroups of Public Groups', function() {
        const heading = 'Hidden Subgroups of Public Groups'

        it(`Should NOT let Non-members delete another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotFindToDelete(matrix.users.nonMember, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let invited users delete another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotFindToDelete(matrix.users.invited, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let banned members delete another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotFindToDelete(matrix.users.banned, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let Parent Group Members delete another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotFindToDelete(matrix.users.topLevelMember, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let Parent Group Moderators delete another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotFindToDelete(matrix.users.topLevelModerator, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Parent Group Admins delete another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanDelete(matrix.users.topLevelAdmin, matrix.users.creator, matrix.posts[heading])
        })

        it(`Should let Members delete their own comments`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanDelete(matrix.users.subgroupMember, matrix.users.subgroupMember, matrix.posts[heading])
        })

        it(`Should NOT let Members delete another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertNotAuthorizedToDelete(matrix.users.subgroupMember, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Group Moderators delete another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanDelete(matrix.users.subgroupModerator, matrix.users.creator, matrix.posts[heading])
        })

        it(`Should let Group Admins delete another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanDelete(matrix.users.subgroupAdmin, matrix.users.creator, matrix.posts[heading])
        })

        it(`Should let Site moderators delete another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanDelete(matrix.users.siteModerator, matrix.users.creator, matrix.posts[heading])
        })
    })
})
