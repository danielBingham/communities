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
const {
    flagForGroup,
    moderationBody,
    getGroupModeration,
    patchGroupModeration
} = require('../../../../lib/groupModerations')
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
// Who can moderate the posts in a group: the matrix in
// documentation/testing/test-cases/GroupModeration/update/permissions.md,
// against the groups and users in ../groupMatrix.js.
//
// The controller asks, in order:
//
//   can('view', 'Group'), then can('view', 'GroupPost')  -> 404 not-found
//   can('moderate', 'Group')                              -> 403 not-authorized
//
// So someone who can't see a group's posts is told the moderation isn't
// there, and someone who can see them, but doesn't moderate the group, is
// refused. Each test approves or rejects a flag of its own, on a post User1
// makes and flags for it, and a refused test checks the flag is unchanged.
//
// PARENT GROUP ADMINS can moderate the posts of every kind of subgroup: an
// admin of a group admins its subgroups (can('admin', 'Group')), and so
// moderates them, as they can list a subgroup's moderation queue. The web
// app only offers moderation to a group's members, but the API doesn't
// ask.
// ============================================================================

describe('PATCH /group/:groupId/moderation/:id', function() {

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
     * Make a post of User1's in the group under `heading`, and flag it as
     * User1, for a test to moderate.
     *
     * @param {string} heading The group's heading in the matrix.
     *
     * @returns {Promise<GroupModeration>}
     */
    const createFlagToModerate = async function(heading) {
        const group = groups[heading]
        const post = await createGroupPost(users.admin.session, users.admin.user.id, group.id, group.type, {
            content: `A flagged post in the ${heading} to moderate.`
        })
        return await flagForGroup(users.admin.session, users.admin.user.id, group.id, post.id)
    }

    /**
     * Assert that `user` can reject a flagged post in the group under
     * `heading`, with a reason.
     *
     * @param {Object} user As loginAs() returns them.
     * @param {string} heading The group's heading in the matrix.
     *
     * @returns {Promise<void>}
     */
    const assertCanModerate = async function(user, heading) {
        const moderation = await createFlagToModerate(heading)

        const response = await patchGroupModeration(user.session, moderation.groupId, moderation.id,
            moderationBody(user.user.id, moderation, 'rejected', 'Against the rules.'))

        assert.equal(response.status, 201, `Expected the decision to be accepted: ${JSON.stringify(response.content)}`)
        assert.equal(response.content?.entity?.id, moderation.id)
        assert.equal(response.content?.entity?.status, 'rejected')
        assert.equal(response.content?.entity?.reason, 'Against the rules.')
    }

    /**
     * Assert that `user` can't moderate a flagged post in the group under
     * `heading`: they're refused with `status`, and the flag is left as it
     * was.
     *
     * @param {Object} user As loginAs() returns them.
     * @param {string} heading The group's heading in the matrix.
     * @param {number} status 404, for someone who can't see the group's
     * posts, or 403, for someone who can but doesn't moderate it.
     *
     * @returns {Promise<void>}
     */
    const assertCannotModerate = async function(user, heading, status) {
        const moderation = await createFlagToModerate(heading)

        const response = await patchGroupModeration(user.session, moderation.groupId, moderation.id,
            moderationBody(user.user.id, moderation, 'rejected', 'Against the rules.'))

        assert.equal(response.status, status, `Expected the decision to be refused with ${status}: ${JSON.stringify(response.content)}`)
        assert.equal(response.content?.error?.type, status === 404 ? 'not-found' : 'not-authorized')

        const after = await getGroupModeration(users.admin.session, moderation.groupId, moderation.id)
        assert.equal(after.content?.entity?.status, 'flagged', `Expected the flag to be unchanged.`)
    }

    describe('Top level Groups', function() {

        describe('Public Groups', function() {
            const heading = 'Public Groups'

            it(`Should NOT let Non-members moderate posts`, async function() {
                await assertCannotModerate(users.nonMember, heading, 403)
            })

            it(`Should NOT let Members moderate posts`, async function() {
                await assertCannotModerate(users.member, heading, 403)
            })

            it(`Should let Group Moderators moderate posts`, async function() {
                await assertCanModerate(users.moderator, heading)
            })

            it(`Should let Group Admins moderate posts`, async function() {
                await assertCanModerate(users.admin, heading)
            })
        })

        describe('Private Groups', function() {
            const heading = 'Private Groups'

            it(`Should NOT let Non-members moderate posts`, async function() {
                await assertCannotModerate(users.nonMember, heading, 404)
            })

            it(`Should NOT let Members moderate posts`, async function() {
                await assertCannotModerate(users.member, heading, 403)
            })

            it(`Should let Group Moderators moderate posts`, async function() {
                await assertCanModerate(users.moderator, heading)
            })

            it(`Should let Group Admins moderate posts`, async function() {
                await assertCanModerate(users.admin, heading)
            })
        })

        describe('Hidden Groups', function() {
            const heading = 'Hidden Groups'

            it(`Should NOT let Non-members moderate posts`, async function() {
                await assertCannotModerate(users.nonMember, heading, 404)
            })

            it(`Should NOT let Members moderate posts`, async function() {
                await assertCannotModerate(users.member, heading, 403)
            })

            it(`Should let Group Moderators moderate posts`, async function() {
                await assertCanModerate(users.moderator, heading)
            })

            it(`Should let Group Admins moderate posts`, async function() {
                await assertCanModerate(users.admin, heading)
            })
        })
    })

    describe('Subgroups of Public Groups', function() {

        describe('Public Subgroups of Public Groups', function() {
            const heading = 'Public Subgroups of Public Groups'

            it(`Should NOT let Non-members moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotModerate(users.nonMember, heading, 403)
            })

            it(`Should NOT let Parent Group Members moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotModerate(users.parentMember, heading, 403)
            })

            it(`Should let Parent Group Admins moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanModerate(users.parentAdmin, heading)
            })

            it(`Should NOT let Members moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotModerate(users.member, heading, 403)
            })

            it(`Should let Group Moderators moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanModerate(users.moderator, heading)
            })

            it(`Should let Group Admins moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanModerate(users.admin, heading)
            })
        })

        describe('Private Subgroups of Public Groups', function() {
            const heading = 'Private Subgroups of Public Groups'

            it(`Should NOT let Non-members moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotModerate(users.nonMember, heading, 404)
            })

            it(`Should NOT let Parent Group Members moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotModerate(users.parentMember, heading, 404)
            })

            it(`Should let Parent Group Admins moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanModerate(users.parentAdmin, heading)
            })

            it(`Should NOT let Members moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotModerate(users.member, heading, 403)
            })

            it(`Should let Group Moderators moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanModerate(users.moderator, heading)
            })

            it(`Should let Group Admins moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanModerate(users.admin, heading)
            })
        })

        describe('Hidden Subgroups of Public Groups', function() {
            const heading = 'Hidden Subgroups of Public Groups'

            it(`Should NOT let Non-members moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotModerate(users.nonMember, heading, 404)
            })

            it(`Should NOT let Parent Group Members moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotModerate(users.parentMember, heading, 404)
            })

            it(`Should let Parent Group Admins moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanModerate(users.parentAdmin, heading)
            })

            it(`Should NOT let Members moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotModerate(users.member, heading, 403)
            })

            it(`Should let Group Moderators moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanModerate(users.moderator, heading)
            })

            it(`Should let Group Admins moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanModerate(users.admin, heading)
            })
        })
    })

    describe('Subgroups of Private Groups', function() {

        describe('Open Subgroups of Private Groups', function() {
            const heading = 'Open Subgroups of Private Groups'

            it(`Should NOT let Non-members moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotModerate(users.nonMember, heading, 404)
            })

            it(`Should NOT let Parent Group Members moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotModerate(users.parentMember, heading, 403)
            })

            it(`Should let Parent Group Admins moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanModerate(users.parentAdmin, heading)
            })

            it(`Should NOT let Members moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotModerate(users.member, heading, 403)
            })

            it(`Should let Group Moderators moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanModerate(users.moderator, heading)
            })

            it(`Should let Group Admins moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanModerate(users.admin, heading)
            })
        })

        describe('Private Subgroups of Private Groups', function() {
            const heading = 'Private Subgroups of Private Groups'

            it(`Should NOT let Non-members moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotModerate(users.nonMember, heading, 404)
            })

            it(`Should NOT let Parent Group Members moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotModerate(users.parentMember, heading, 404)
            })

            it(`Should let Parent Group Admins moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanModerate(users.parentAdmin, heading)
            })

            it(`Should NOT let Members moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotModerate(users.member, heading, 403)
            })

            it(`Should let Group Moderators moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanModerate(users.moderator, heading)
            })

            it(`Should let Group Admins moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanModerate(users.admin, heading)
            })
        })

        describe('Hidden Subgroups of Private Groups', function() {
            const heading = 'Hidden Subgroups of Private Groups'

            it(`Should NOT let Non-members moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotModerate(users.nonMember, heading, 404)
            })

            it(`Should NOT let Parent Group Members moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotModerate(users.parentMember, heading, 404)
            })

            it(`Should let Parent Group Admins moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanModerate(users.parentAdmin, heading)
            })

            it(`Should NOT let Members moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotModerate(users.member, heading, 403)
            })

            it(`Should let Group Moderators moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanModerate(users.moderator, heading)
            })

            it(`Should let Group Admins moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanModerate(users.admin, heading)
            })
        })
    })

    describe('Subgroups of Hidden Groups', function() {

        describe('Open Subgroups of Hidden Groups', function() {
            const heading = 'Open Subgroups of Hidden Groups'

            it(`Should NOT let Non-members moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotModerate(users.nonMember, heading, 404)
            })

            it(`Should NOT let Parent Group Members moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotModerate(users.parentMember, heading, 403)
            })

            it(`Should let Parent Group Admins moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanModerate(users.parentAdmin, heading)
            })

            it(`Should NOT let Members moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotModerate(users.member, heading, 403)
            })

            it(`Should let Group Moderators moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanModerate(users.moderator, heading)
            })

            it(`Should let Group Admins moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanModerate(users.admin, heading)
            })
        })

        describe('Private Subgroups of Hidden Groups', function() {
            const heading = 'Private Subgroups of Hidden Groups'

            it(`Should NOT let Non-members moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotModerate(users.nonMember, heading, 404)
            })

            it(`Should NOT let Parent Group Members moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotModerate(users.parentMember, heading, 404)
            })

            it(`Should let Parent Group Admins moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanModerate(users.parentAdmin, heading)
            })

            it(`Should NOT let Members moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotModerate(users.member, heading, 403)
            })

            it(`Should let Group Moderators moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanModerate(users.moderator, heading)
            })

            it(`Should let Group Admins moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanModerate(users.admin, heading)
            })
        })

        describe('Hidden Subgroups of Hidden Groups', function() {
            const heading = 'Hidden Subgroups of Hidden Groups'

            it(`Should NOT let Non-members moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotModerate(users.nonMember, heading, 404)
            })

            it(`Should NOT let Parent Group Members moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotModerate(users.parentMember, heading, 404)
            })

            it(`Should let Parent Group Admins moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanModerate(users.parentAdmin, heading)
            })

            it(`Should NOT let Members moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCannotModerate(users.member, heading, 403)
            })

            it(`Should let Group Moderators moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanModerate(users.moderator, heading)
            })

            it(`Should let Group Admins moderate posts`, async function(t) {
                if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
                await assertCanModerate(users.admin, heading)
            })
        })
    })
})
