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

const { createSuiteUsers, deleteSuiteUsers } = require('../../../../lib/testUsers')
const { createGroupPost } = require('../../../../lib/posts')
const { flagForGroup, getGroupModeration } = require('../../../../lib/groupModerations')
const {
    SUBGROUPS_FEATURE,
    loginMatrixUsers,
    logoutMatrixUsers,
    createGroupMatrix,
    deleteGroupMatrix
} = require('../groupMatrix')

// The users these tests log in as, or act on.
before(async function() {
    await createSuiteUsers({
        'user1': { name: 'Test User1' },
        'user2': { name: 'Test User2' },
        'user3': { name: 'Test User3' },
        'user4': { name: 'Test User4' },
        'user6': { name: 'Test User6' },
        'user7': { name: 'Test User7' }
    })
})

after(async function() {
    await deleteSuiteUsers()
})

// ============================================================================
// Who can see the moderation status of the posts in a group: the matrix in
// documentation/testing/test-cases/GroupModeration/read/permissions.md,
// against the groups and users in ../groupMatrix.js, through
// GET /group/:groupId/moderation/:id.
//
// Anyone who can see a group's posts can see their moderation: the
// controller asks can('view', 'Group') and then can('view', 'GroupPost').
// Someone who can't see the posts is told the moderation isn't there (404
// not-found), whether or not they can see the group itself.
//
// Each group has a post of User1's in it, flagged by User1.
//
// PARENT GROUP ADMINS can see the moderation of the posts of every kind of
// subgroup, for the reason given in ../postGroupModerations/permissions
// .spec.js: they moderate their groups' subgroups, so they can see their
// posts.
// ============================================================================

describe('GET /group/:groupId/moderation/:id', function() {

    let users = null
    let groups = {}
    let subgroupsEnabled = false

    // The moderation of the post in each group, by the group's heading.
    const moderations = {}

    before(async function() {
        users = await loginMatrixUsers()

        const matrix = await createGroupMatrix(users)
        subgroupsEnabled = matrix.subgroupsEnabled
        groups = matrix.groups

        for (const [ heading, group ] of Object.entries(groups)) {
            const post = await createGroupPost(users.admin.session, users.admin.user.id, group.id, group.type, {
                content: `A flagged post in the ${heading}.`
            })
            moderations[heading] = await flagForGroup(users.admin.session, users.admin.user.id, group.id, post.id)
        }
    })

    after(async function() {
        if ( users ) {
            await deleteGroupMatrix(users, groups)
            await logoutMatrixUsers(users)
        }
    })

    /**
     * Assert that `user` can see the moderation of the post in the group
     * under `heading`.
     *
     * @param {Object} user As loginAs() returns them.
     * @param {string} heading The group's heading in the matrix.
     *
     * @returns {Promise<void>}
     */
    const assertCanView = async function(user, heading) {
        const moderation = moderations[heading]

        const response = await getGroupModeration(user.session, moderation.groupId, moderation.id)

        assert.equal(response.status, 200, `Expected the moderation: ${JSON.stringify(response.content)}`)
        assert.equal(response.content?.entity?.id, moderation.id)
        assert.equal(response.content?.entity?.postId, moderation.postId)
        assert.equal(response.content?.entity?.status, 'flagged')
    }

    /**
     * Assert that `user` can't see the moderation of the post in the group
     * under `heading`, and is told it isn't there.
     *
     * @param {Object} user As loginAs() returns them.
     * @param {string} heading The group's heading in the matrix.
     *
     * @returns {Promise<void>}
     */
    const assertCannotView = async function(user, heading) {
        const moderation = moderations[heading]

        const response = await getGroupModeration(user.session, moderation.groupId, moderation.id)

        assert.equal(response.status, 404, `Expected the moderation to be hidden: ${JSON.stringify(response.content)}`)
        assert.equal(response.content?.error?.type, 'not-found')
    }

    describe('Top level Groups', function() {

        describe('Public Groups', function() {
            const heading = 'Public Groups'

            it(`Should let Non-members see the moderation status of posts`, async function() {
                await assertCanView(users.nonMember, heading)
            })

            it(`Should let Members see the moderation status of posts`, async function() {
                await assertCanView(users.member, heading)
            })

            it(`Should let Group Moderators see the moderation status of posts`, async function() {
                await assertCanView(users.moderator, heading)
            })

            it(`Should let Group Admins see the moderation status of posts`, async function() {
                await assertCanView(users.admin, heading)
            })
        })

        describe('Private Groups', function() {
            const heading = 'Private Groups'

            it(`Should NOT let Non-members see the moderation status of posts`, async function() {
                await assertCannotView(users.nonMember, heading)
            })

            it(`Should let Members see the moderation status of posts`, async function() {
                await assertCanView(users.member, heading)
            })

            it(`Should let Group Moderators see the moderation status of posts`, async function() {
                await assertCanView(users.moderator, heading)
            })

            it(`Should let Group Admins see the moderation status of posts`, async function() {
                await assertCanView(users.admin, heading)
            })
        })

        describe('Hidden Groups', function() {
            const heading = 'Hidden Groups'

            it(`Should NOT let Non-members see the moderation status of posts`, async function() {
                await assertCannotView(users.nonMember, heading)
            })

            it(`Should let Members see the moderation status of posts`, async function() {
                await assertCanView(users.member, heading)
            })

            it(`Should let Group Moderators see the moderation status of posts`, async function() {
                await assertCanView(users.moderator, heading)
            })

            it(`Should let Group Admins see the moderation status of posts`, async function() {
                await assertCanView(users.admin, heading)
            })
        })
    })

    describe('Subgroups of Public Groups', function() {

        describe('Public Subgroups of Public Groups', function() {
            const heading = 'Public Subgroups of Public Groups'

            it(`Should let Non-members see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanView(users.nonMember, heading)
            })

            it(`Should let Parent Group Members see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanView(users.parentMember, heading)
            })

            it(`Should let Parent Group Admins see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanView(users.parentAdmin, heading)
            })

            it(`Should let Members see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanView(users.member, heading)
            })

            it(`Should let Group Moderators see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanView(users.moderator, heading)
            })

            it(`Should let Group Admins see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanView(users.admin, heading)
            })
        })

        describe('Private Subgroups of Public Groups', function() {
            const heading = 'Private Subgroups of Public Groups'

            it(`Should NOT let Non-members see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotView(users.nonMember, heading)
            })

            it(`Should NOT let Parent Group Members see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotView(users.parentMember, heading)
            })

            it(`Should let Parent Group Admins see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanView(users.parentAdmin, heading)
            })

            it(`Should let Members see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanView(users.member, heading)
            })

            it(`Should let Group Moderators see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanView(users.moderator, heading)
            })

            it(`Should let Group Admins see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanView(users.admin, heading)
            })
        })

        describe('Hidden Subgroups of Public Groups', function() {
            const heading = 'Hidden Subgroups of Public Groups'

            it(`Should NOT let Non-members see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotView(users.nonMember, heading)
            })

            it(`Should NOT let Parent Group Members see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotView(users.parentMember, heading)
            })

            it(`Should let Parent Group Admins see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanView(users.parentAdmin, heading)
            })

            it(`Should let Members see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanView(users.member, heading)
            })

            it(`Should let Group Moderators see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanView(users.moderator, heading)
            })

            it(`Should let Group Admins see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanView(users.admin, heading)
            })
        })
    })

    describe('Subgroups of Private Groups', function() {

        describe('Open Subgroups of Private Groups', function() {
            const heading = 'Open Subgroups of Private Groups'

            it(`Should NOT let Non-members see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotView(users.nonMember, heading)
            })

            it(`Should let Parent Group Members see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanView(users.parentMember, heading)
            })

            it(`Should let Parent Group Admins see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanView(users.parentAdmin, heading)
            })

            it(`Should let Members see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanView(users.member, heading)
            })

            it(`Should let Group Moderators see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanView(users.moderator, heading)
            })

            it(`Should let Group Admins see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanView(users.admin, heading)
            })
        })

        describe('Private Subgroups of Private Groups', function() {
            const heading = 'Private Subgroups of Private Groups'

            it(`Should NOT let Non-members see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotView(users.nonMember, heading)
            })

            it(`Should NOT let Parent Group Members see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotView(users.parentMember, heading)
            })

            it(`Should let Parent Group Admins see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanView(users.parentAdmin, heading)
            })

            it(`Should let Members see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanView(users.member, heading)
            })

            it(`Should let Group Moderators see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanView(users.moderator, heading)
            })

            it(`Should let Group Admins see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanView(users.admin, heading)
            })
        })

        describe('Hidden Subgroups of Private Groups', function() {
            const heading = 'Hidden Subgroups of Private Groups'

            it(`Should NOT let Non-members see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotView(users.nonMember, heading)
            })

            it(`Should NOT let Parent Group Members see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotView(users.parentMember, heading)
            })

            it(`Should let Parent Group Admins see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanView(users.parentAdmin, heading)
            })

            it(`Should let Members see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanView(users.member, heading)
            })

            it(`Should let Group Moderators see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanView(users.moderator, heading)
            })

            it(`Should let Group Admins see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanView(users.admin, heading)
            })
        })
    })

    describe('Subgroups of Hidden Groups', function() {

        describe('Open Subgroups of Hidden Groups', function() {
            const heading = 'Open Subgroups of Hidden Groups'

            it(`Should NOT let Non-members see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotView(users.nonMember, heading)
            })

            it(`Should let Parent Group Members see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanView(users.parentMember, heading)
            })

            it(`Should let Parent Group Admins see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanView(users.parentAdmin, heading)
            })

            it(`Should let Members see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanView(users.member, heading)
            })

            it(`Should let Group Moderators see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanView(users.moderator, heading)
            })

            it(`Should let Group Admins see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanView(users.admin, heading)
            })
        })

        describe('Private Subgroups of Hidden Groups', function() {
            const heading = 'Private Subgroups of Hidden Groups'

            it(`Should NOT let Non-members see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotView(users.nonMember, heading)
            })

            it(`Should NOT let Parent Group Members see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotView(users.parentMember, heading)
            })

            it(`Should let Parent Group Admins see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanView(users.parentAdmin, heading)
            })

            it(`Should let Members see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanView(users.member, heading)
            })

            it(`Should let Group Moderators see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanView(users.moderator, heading)
            })

            it(`Should let Group Admins see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanView(users.admin, heading)
            })
        })

        describe('Hidden Subgroups of Hidden Groups', function() {
            const heading = 'Hidden Subgroups of Hidden Groups'

            it(`Should NOT let Non-members see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotView(users.nonMember, heading)
            })

            it(`Should NOT let Parent Group Members see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotView(users.parentMember, heading)
            })

            it(`Should let Parent Group Admins see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanView(users.parentAdmin, heading)
            })

            it(`Should let Members see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanView(users.member, heading)
            })

            it(`Should let Group Moderators see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanView(users.moderator, heading)
            })

            it(`Should let Group Admins see the moderation status of posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanView(users.admin, heading)
            })
        })
    })
})
