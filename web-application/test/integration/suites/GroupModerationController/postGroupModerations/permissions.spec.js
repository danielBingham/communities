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
const { flagBody, postGroupModerations } = require('../../../../lib/groupModerations')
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
// Who can flag the posts in a group for its moderators: the matrix in
// documentation/testing/test-cases/GroupModeration/create/permissions.md,
// against the groups and users in ../groupMatrix.js.
//
// Anyone who can see a group's posts can flag them: the controller asks
// can('view', 'Group') and then can('view', 'GroupPost'), and flagging asks
// for nothing more. Someone who can't see the posts is told the group isn't
// there (404 not-found), whether or not they can see the group itself, so
// a refused flag doesn't say whether the post exists.
//
// Each test flags a post of its own, which User1 makes for it: a post can
// only be flagged once.
//
// PARENT GROUP ADMINS can flag the posts of every kind of subgroup, even a
// Private or Hidden one they aren't a member of: an admin of a group admins
// its subgroups (can('admin', 'Group')), and so moderates them, and a
// group's moderators can see its posts, as getting a post (GET /post/:id)
// lets them.
// ============================================================================

describe('POST /group/:groupId/moderations', function() {

    let users = null
    let groups = {}
    let subgroupsEnabled = false

    before(async function() {
        users = await loginMatrixUsers()

        const matrix = await createGroupMatrix(users)
        subgroupsEnabled = matrix.subgroupsEnabled
        groups = matrix.groups
    })

    after(async function() {
        if ( users ) {
            await deleteGroupMatrix(users, groups)
            await logoutMatrixUsers(users)
        }
    })

    /**
     * Make a post of User1's in the group under `heading`, for a test to
     * flag.
     *
     * @param {string} heading The group's heading in the matrix.
     *
     * @returns {Promise<Post>}
     */
    const createPostToFlag = async function(heading) {
        const group = groups[heading]
        return await createGroupPost(users.admin.session, users.admin.user.id, group.id, group.type, {
            content: `A post in the ${heading} to flag.`
        })
    }

    /**
     * Assert that `user` can flag a post in the group under `heading`.
     *
     * @param {Object} user As loginAs() returns them.
     * @param {string} heading The group's heading in the matrix.
     *
     * @returns {Promise<void>}
     */
    const assertCanFlag = async function(user, heading) {
        const group = groups[heading]
        const post = await createPostToFlag(heading)

        const response = await postGroupModerations(user.session, group.id, flagBody(user.user.id, group.id, post.id))

        assert.equal(response.status, 201, `Expected the flag to be accepted: ${JSON.stringify(response.content)}`)
        assert.equal(response.content?.entity?.postId, post.id)
        assert.equal(response.content?.entity?.groupId, group.id)
        assert.equal(response.content?.entity?.status, 'flagged')
    }

    /**
     * Assert that `user` can't flag a post in the group under `heading`, and
     * is told it isn't there.
     *
     * @param {Object} user As loginAs() returns them.
     * @param {string} heading The group's heading in the matrix.
     *
     * @returns {Promise<void>}
     */
    const assertCannotFlag = async function(user, heading) {
        const group = groups[heading]
        const post = await createPostToFlag(heading)

        const response = await postGroupModerations(user.session, group.id, flagBody(user.user.id, group.id, post.id))

        assert.equal(response.status, 404, `Expected the flag to be refused: ${JSON.stringify(response.content)}`)
        assert.equal(response.content?.error?.type, 'not-found')
    }

    describe('Top level Groups', function() {

        describe('Public Groups', function() {
            const heading = 'Public Groups'

            it(`Should let Non-members flag posts`, async function() {
                await assertCanFlag(users.nonMember, heading)
            })

            it(`Should let Members flag posts`, async function() {
                await assertCanFlag(users.member, heading)
            })

            it(`Should let Group Moderators flag posts`, async function() {
                await assertCanFlag(users.moderator, heading)
            })

            it(`Should let Group Admins flag posts`, async function() {
                await assertCanFlag(users.admin, heading)
            })
        })

        describe('Private Groups', function() {
            const heading = 'Private Groups'

            it(`Should NOT let Non-members flag posts`, async function() {
                await assertCannotFlag(users.nonMember, heading)
            })

            it(`Should let Members flag posts`, async function() {
                await assertCanFlag(users.member, heading)
            })

            it(`Should let Group Moderators flag posts`, async function() {
                await assertCanFlag(users.moderator, heading)
            })

            it(`Should let Group Admins flag posts`, async function() {
                await assertCanFlag(users.admin, heading)
            })
        })

        describe('Hidden Groups', function() {
            const heading = 'Hidden Groups'

            it(`Should NOT let Non-members flag posts`, async function() {
                await assertCannotFlag(users.nonMember, heading)
            })

            it(`Should let Members flag posts`, async function() {
                await assertCanFlag(users.member, heading)
            })

            it(`Should let Group Moderators flag posts`, async function() {
                await assertCanFlag(users.moderator, heading)
            })

            it(`Should let Group Admins flag posts`, async function() {
                await assertCanFlag(users.admin, heading)
            })
        })
    })

    describe('Subgroups of Public Groups', function() {

        describe('Public Subgroups of Public Groups', function() {
            const heading = 'Public Subgroups of Public Groups'

            it(`Should let Non-members flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanFlag(users.nonMember, heading)
            })

            it(`Should let Parent Group Members flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanFlag(users.parentMember, heading)
            })

            it(`Should let Parent Group Admins flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanFlag(users.parentAdmin, heading)
            })

            it(`Should let Members flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanFlag(users.member, heading)
            })

            it(`Should let Group Moderators flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanFlag(users.moderator, heading)
            })

            it(`Should let Group Admins flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanFlag(users.admin, heading)
            })
        })

        describe('Private Subgroups of Public Groups', function() {
            const heading = 'Private Subgroups of Public Groups'

            it(`Should NOT let Non-members flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotFlag(users.nonMember, heading)
            })

            it(`Should NOT let Parent Group Members flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotFlag(users.parentMember, heading)
            })

            it(`Should let Parent Group Admins flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanFlag(users.parentAdmin, heading)
            })

            it(`Should let Members flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanFlag(users.member, heading)
            })

            it(`Should let Group Moderators flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanFlag(users.moderator, heading)
            })

            it(`Should let Group Admins flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanFlag(users.admin, heading)
            })
        })

        describe('Hidden Subgroups of Public Groups', function() {
            const heading = 'Hidden Subgroups of Public Groups'

            it(`Should NOT let Non-members flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotFlag(users.nonMember, heading)
            })

            it(`Should NOT let Parent Group Members flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotFlag(users.parentMember, heading)
            })

            it(`Should let Parent Group Admins flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanFlag(users.parentAdmin, heading)
            })

            it(`Should let Members flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanFlag(users.member, heading)
            })

            it(`Should let Group Moderators flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanFlag(users.moderator, heading)
            })

            it(`Should let Group Admins flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanFlag(users.admin, heading)
            })
        })
    })

    describe('Subgroups of Private Groups', function() {

        describe('Open Subgroups of Private Groups', function() {
            const heading = 'Open Subgroups of Private Groups'

            it(`Should NOT let Non-members flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotFlag(users.nonMember, heading)
            })

            it(`Should let Parent Group Members flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanFlag(users.parentMember, heading)
            })

            it(`Should let Parent Group Admins flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanFlag(users.parentAdmin, heading)
            })

            it(`Should let Members flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanFlag(users.member, heading)
            })

            it(`Should let Group Moderators flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanFlag(users.moderator, heading)
            })

            it(`Should let Group Admins flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanFlag(users.admin, heading)
            })
        })

        describe('Private Subgroups of Private Groups', function() {
            const heading = 'Private Subgroups of Private Groups'

            it(`Should NOT let Non-members flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotFlag(users.nonMember, heading)
            })

            it(`Should NOT let Parent Group Members flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotFlag(users.parentMember, heading)
            })

            it(`Should let Parent Group Admins flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanFlag(users.parentAdmin, heading)
            })

            it(`Should let Members flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanFlag(users.member, heading)
            })

            it(`Should let Group Moderators flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanFlag(users.moderator, heading)
            })

            it(`Should let Group Admins flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanFlag(users.admin, heading)
            })
        })

        describe('Hidden Subgroups of Private Groups', function() {
            const heading = 'Hidden Subgroups of Private Groups'

            it(`Should NOT let Non-members flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotFlag(users.nonMember, heading)
            })

            it(`Should NOT let Parent Group Members flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotFlag(users.parentMember, heading)
            })

            it(`Should let Parent Group Admins flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanFlag(users.parentAdmin, heading)
            })

            it(`Should let Members flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanFlag(users.member, heading)
            })

            it(`Should let Group Moderators flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanFlag(users.moderator, heading)
            })

            it(`Should let Group Admins flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanFlag(users.admin, heading)
            })
        })
    })

    describe('Subgroups of Hidden Groups', function() {

        describe('Open Subgroups of Hidden Groups', function() {
            const heading = 'Open Subgroups of Hidden Groups'

            it(`Should NOT let Non-members flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotFlag(users.nonMember, heading)
            })

            it(`Should let Parent Group Members flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanFlag(users.parentMember, heading)
            })

            it(`Should let Parent Group Admins flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanFlag(users.parentAdmin, heading)
            })

            it(`Should let Members flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanFlag(users.member, heading)
            })

            it(`Should let Group Moderators flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanFlag(users.moderator, heading)
            })

            it(`Should let Group Admins flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanFlag(users.admin, heading)
            })
        })

        describe('Private Subgroups of Hidden Groups', function() {
            const heading = 'Private Subgroups of Hidden Groups'

            it(`Should NOT let Non-members flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotFlag(users.nonMember, heading)
            })

            it(`Should NOT let Parent Group Members flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotFlag(users.parentMember, heading)
            })

            it(`Should let Parent Group Admins flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanFlag(users.parentAdmin, heading)
            })

            it(`Should let Members flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanFlag(users.member, heading)
            })

            it(`Should let Group Moderators flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanFlag(users.moderator, heading)
            })

            it(`Should let Group Admins flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanFlag(users.admin, heading)
            })
        })

        describe('Hidden Subgroups of Hidden Groups', function() {
            const heading = 'Hidden Subgroups of Hidden Groups'

            it(`Should NOT let Non-members flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotFlag(users.nonMember, heading)
            })

            it(`Should NOT let Parent Group Members flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotFlag(users.parentMember, heading)
            })

            it(`Should let Parent Group Admins flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanFlag(users.parentAdmin, heading)
            })

            it(`Should let Members flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanFlag(users.member, heading)
            })

            it(`Should let Group Moderators flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanFlag(users.moderator, heading)
            })

            it(`Should let Group Admins flag posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanFlag(users.admin, heading)
            })
        })
    })
})
