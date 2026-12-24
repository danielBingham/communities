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
    assertCanEditOwnComment,
    assertNotAuthorizedToEdit,
    assertCannotFindToEdit
} = require('./assertions')

// ============================================================================
// The update matrix (documentation/testing/test-cases/PostComment/update/
// permissions.md) for posts in Public Groups and their subgroups, with the groups
// and users in ../../groupMatrix.js.
//
// Only a comment's author can edit it: moderators and admins can't. Someone who
// can see the post is refused (403 not-authorized). To anyone who can't, the
// post isn't there (404 not-found).
// ============================================================================

describe('PATCH /post/:postId/comment/:id', function() {

    let matrix = null

    before(async function() {
        matrix = await createGroupMatrix('Public Groups')
    })

    after(async function() {
        await deleteGroupMatrix(matrix)
    })

    describe('Public Groups', function() {
        const heading = 'Public Groups'

        it(`Should let Non-members edit their own comments`, async function() {
            await assertCanEditOwnComment(matrix.users.nonMember, matrix.posts[heading])
        })

        it(`Should NOT let Non-members edit another user's comment`, async function() {
            await assertNotAuthorizedToEdit(matrix.users.nonMember, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let invited users edit another user's comment`, async function() {
            await assertNotAuthorizedToEdit(matrix.users.invited, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let banned members edit another user's comment`, async function() {
            await assertCannotFindToEdit(matrix.users.banned, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Members edit their own comments`, async function() {
            await assertCanEditOwnComment(matrix.users.topLevelMember, matrix.posts[heading])
        })

        it(`Should NOT let Members edit another user's comment`, async function() {
            await assertNotAuthorizedToEdit(matrix.users.topLevelMember, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let Group Moderators edit another user's comment`, async function() {
            await assertNotAuthorizedToEdit(matrix.users.topLevelModerator, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let Group Admins edit another user's comment`, async function() {
            await assertNotAuthorizedToEdit(matrix.users.topLevelAdmin, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let Site moderators edit another user's comment`, async function() {
            await assertNotAuthorizedToEdit(matrix.users.siteModerator, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })
    })

    describe('Public Subgroups of Public Groups', function() {
        const heading = 'Public Subgroups of Public Groups'

        it(`Should let Non-members edit their own comments`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanEditOwnComment(matrix.users.nonMember, matrix.posts[heading])
        })

        it(`Should NOT let Non-members edit another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertNotAuthorizedToEdit(matrix.users.nonMember, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let invited users edit another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertNotAuthorizedToEdit(matrix.users.invited, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let banned members edit another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotFindToEdit(matrix.users.banned, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Parent Group Members edit their own comments`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanEditOwnComment(matrix.users.topLevelMember, matrix.posts[heading])
        })

        it(`Should NOT let Parent Group Members edit another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertNotAuthorizedToEdit(matrix.users.topLevelMember, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let Parent Group Moderators edit another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertNotAuthorizedToEdit(matrix.users.topLevelModerator, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let Parent Group Admins edit another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertNotAuthorizedToEdit(matrix.users.topLevelAdmin, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Members edit their own comments`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanEditOwnComment(matrix.users.subgroupMember, matrix.posts[heading])
        })

        it(`Should NOT let Members edit another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertNotAuthorizedToEdit(matrix.users.subgroupMember, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let Group Moderators edit another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertNotAuthorizedToEdit(matrix.users.subgroupModerator, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let Group Admins edit another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertNotAuthorizedToEdit(matrix.users.subgroupAdmin, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let Site moderators edit another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertNotAuthorizedToEdit(matrix.users.siteModerator, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })
    })

    describe('Private Subgroups of Public Groups', function() {
        const heading = 'Private Subgroups of Public Groups'

        it(`Should NOT let Non-members edit another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotFindToEdit(matrix.users.nonMember, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let invited users edit another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotFindToEdit(matrix.users.invited, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let banned members edit another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotFindToEdit(matrix.users.banned, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let Parent Group Members edit another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotFindToEdit(matrix.users.topLevelMember, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let Parent Group Moderators edit another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotFindToEdit(matrix.users.topLevelModerator, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let Parent Group Admins edit another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertNotAuthorizedToEdit(matrix.users.topLevelAdmin, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Members edit their own comments`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanEditOwnComment(matrix.users.subgroupMember, matrix.posts[heading])
        })

        it(`Should NOT let Members edit another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertNotAuthorizedToEdit(matrix.users.subgroupMember, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let Group Moderators edit another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertNotAuthorizedToEdit(matrix.users.subgroupModerator, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let Group Admins edit another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertNotAuthorizedToEdit(matrix.users.subgroupAdmin, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let Site moderators edit another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertNotAuthorizedToEdit(matrix.users.siteModerator, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })
    })

    describe('Hidden Subgroups of Public Groups', function() {
        const heading = 'Hidden Subgroups of Public Groups'

        it(`Should NOT let Non-members edit another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotFindToEdit(matrix.users.nonMember, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let invited users edit another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotFindToEdit(matrix.users.invited, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let banned members edit another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotFindToEdit(matrix.users.banned, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let Parent Group Members edit another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotFindToEdit(matrix.users.topLevelMember, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let Parent Group Moderators edit another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotFindToEdit(matrix.users.topLevelModerator, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let Parent Group Admins edit another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertNotAuthorizedToEdit(matrix.users.topLevelAdmin, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should let Members edit their own comments`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanEditOwnComment(matrix.users.subgroupMember, matrix.posts[heading])
        })

        it(`Should NOT let Members edit another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertNotAuthorizedToEdit(matrix.users.subgroupMember, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let Group Moderators edit another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertNotAuthorizedToEdit(matrix.users.subgroupModerator, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let Group Admins edit another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertNotAuthorizedToEdit(matrix.users.subgroupAdmin, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })

        it(`Should NOT let Site moderators edit another user's comment`, async function(t) {
            if ( ! matrix.subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertNotAuthorizedToEdit(matrix.users.siteModerator, matrix.users.creator, matrix.posts[heading], matrix.comments[heading])
        })
    })
})
