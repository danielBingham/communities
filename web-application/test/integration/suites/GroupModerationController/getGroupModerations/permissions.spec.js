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

const { initialize, logout, loginAs } = require('../../../../lib/authentication')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../../lib/testUsers')
const {
    createGroup,
    createSubgroup,
    deleteGroup,
    addConfirmedMember,
    setGroupMemberRole,
    setGroupMemberStatus
} = require('../../../../lib/groups')
const { createGroupPost } = require('../../../../lib/posts')
const { flagForGroup, getGroupModerations } = require('../../../../lib/groupModerations')
const { isFeatureEnabled } = require('../../../../lib/system')

// The users these tests log in as, or act on.
before(async function() {
    await createSuiteUsers({
        'user1': { name: 'Test User1' },
        'user2': { name: 'Test User2' },
        'user3': { name: 'Test User3' },
        'user4': { name: 'Test User4' },
        'user5': { name: 'Test User5' },
        'user6': { name: 'Test User6' },
        'user7': { name: 'Test User7' },
        'user-site-moderator': { name: 'Test User Site Moderator', siteRole: 'moderator' }
    })
})

after(async function() {
    await deleteSuiteUsers()
})

const SUBGROUPS_FEATURE = 'issue-165-subgroups'

// ============================================================================
// Who can list a group's moderation queue: the matrix in
// documentation/testing/test-cases/GroupModeration/query/permissions.md,
// with its groups and users:
//
//   Public Group and Private Group, and Private - Private Group, a Private
//   subgroup of Private Group, each with a post flagged in it.
//
//   user1  Group Admin of each.
//   user2  Group Moderator of each.
//   user3  Member of each.
//   user4  A member of none.
//   user5  Banned from each.
//   user6  Group Admin of Private Group only: a Parent Group Admin of
//          Private - Private Group.
//   user7  Group Moderator of Private Group only: a Parent Group Moderator.
//
// The controller asks, in order:
//
//   can('view', 'Group'), then can('view', 'GroupPost')  -> 404 not-found
//   can('moderate', 'Group')                              -> 403 not-authorized
//
// So someone who can't see a group's posts is told the queue isn't there,
// and someone who can see them, but doesn't moderate the group, is refused.
// A site moderator admins, and so moderates, every group; a group's admin
// admins its subgroups.
// ============================================================================

describe('GET /group/:groupId/moderations', function() {

    let subgroupsEnabled = false

    let admin = null
    let moderator = null
    let member = null
    let nonMember = null
    let banned = null
    let parentAdmin = null
    let parentModerator = null
    let siteModerator = null

    let publicGroup = null
    let privateGroup = null
    let subgroup = null

    // The flag in each group, by the group's id.
    const moderations = {}

    before(async function() {
        subgroupsEnabled = await isFeatureEnabled(SUBGROUPS_FEATURE)

        admin = await loginAs('user1')
        moderator = await loginAs('user2')
        member = await loginAs('user3')
        nonMember = await loginAs('user4')
        banned = await loginAs('user5')
        parentAdmin = await loginAs('user6')
        parentModerator = await loginAs('user7')
        siteModerator = await loginAs('user-site-moderator')

        publicGroup = await createGroup(admin.session, { type: 'open' })
        privateGroup = await createGroup(admin.session, { type: 'private', postPermissions: 'members' })
        for (const group of [ publicGroup, privateGroup ]) {
            await addConfirmedMember(admin.session, moderator.session, group.id, moderator.user.id)
            await setGroupMemberRole(admin.session, group.id, moderator.user.id, 'moderator')
            await addConfirmedMember(admin.session, member.session, group.id, member.user.id)
            await addConfirmedMember(admin.session, banned.session, group.id, banned.user.id)
            await setGroupMemberStatus(admin.session, group.id, banned.user.id, 'banned')
        }
        await addConfirmedMember(admin.session, parentAdmin.session, privateGroup.id, parentAdmin.user.id)
        await setGroupMemberRole(admin.session, privateGroup.id, parentAdmin.user.id, 'admin')
        await addConfirmedMember(admin.session, parentModerator.session, privateGroup.id, parentModerator.user.id)
        await setGroupMemberRole(admin.session, privateGroup.id, parentModerator.user.id, 'moderator')

        const groups = [ publicGroup, privateGroup ]
        if ( subgroupsEnabled ) {
            subgroup = await createSubgroup(admin.session, privateGroup.id, 'private')
            groups.push(subgroup)
        }

        for (const group of groups) {
            const post = await createGroupPost(admin.session, admin.user.id, group.id, group.type, { content: 'A post to flag.' })
            moderations[group.id] = await flagForGroup(admin.session, admin.user.id, group.id, post.id)
        }
    })

    after(async function() {
        for (const group of [ subgroup, publicGroup, privateGroup ]) {
            if ( group ) await deleteGroup(admin.session, group.id)
        }
        for (const user of [ admin, moderator, member, nonMember, banned, parentAdmin, parentModerator, siteModerator ]) {
            if ( user ) await logout(user.session)
        }
    })

    /**
     * Assert that `user` can list `group`'s moderation queue: it has the
     * group's flag in it.
     *
     * @param {Object} user As loginAs() returns them.
     * @param {Group} group
     *
     * @returns {Promise<void>}
     */
    const assertCanList = async function(user, group) {
        const response = await getGroupModerations(user.session, group.id)

        assert.equal(response.status, 200, `Expected Group(${group.id})'s queue: ${JSON.stringify(response.content)}`)
        assert.deepEqual(response.content.list, [ moderations[group.id].id ])
    }

    /**
     * Assert that `user` can't list `group`'s moderation queue: they're
     * refused with `status`.
     *
     * @param {Object} user As loginAs() returns them, or { session } for no
     * one.
     * @param {Group} group
     * @param {number} status 401 for no one, 404 for someone who can't see
     * the group's posts, or 403 for someone who can but doesn't moderate it.
     *
     * @returns {Promise<void>}
     */
    const assertCannotList = async function(user, group, status) {
        const TYPES = { 401: 'not-authenticated', 403: 'not-authorized', 404: 'not-found' }

        const response = await getGroupModerations(user.session, group.id)

        assert.equal(response.status, status, `Expected Group(${group.id})'s queue to be refused with ${status}: ${JSON.stringify(response.content)}`)
        assert.equal(response.content?.error?.type, TYPES[status])
        assert.equal(response.content?.list, undefined)
    }

    describe('Groups', function() {

        it(`Should NOT let an unauthenticated visitor list a group's moderation queue`, async function() {
            const visitor = { session: await initialize() }
            await assertCannotList(visitor, publicGroup, 401)
            await assertCannotList(visitor, privateGroup, 401)
        })

        it(`Should let a Group Admin list the group's moderation queue`, async function() {
            await assertCanList(admin, publicGroup)
            await assertCanList(admin, privateGroup)
        })

        it(`Should let a Group Moderator list the group's moderation queue`, async function() {
            await assertCanList(moderator, publicGroup)
            await assertCanList(moderator, privateGroup)
        })

        it(`Should NOT let a Member list the group's moderation queue`, async function() {
            await assertCannotList(member, publicGroup, 403)
            await assertCannotList(member, privateGroup, 403)
        })

        it(`Should NOT let a Non-member list a Public Group's moderation queue`, async function() {
            await assertCannotList(nonMember, publicGroup, 403)
        })

        it(`Should NOT let a Non-member list a Private Group's moderation queue`, async function() {
            await assertCannotList(nonMember, privateGroup, 404)
        })

        it(`Should NOT let a Banned member list the moderation queue of the group they were banned from`, async function() {
            await assertCannotList(banned, publicGroup, 404)
            await assertCannotList(banned, privateGroup, 404)
        })

        it(`Should let a Site moderator list any group's moderation queue`, async function() {
            await assertCanList(siteModerator, publicGroup)
            await assertCanList(siteModerator, privateGroup)
        })
    })

    describe('Subgroups', function() {

        it(`Should let a Parent Group Admin list a subgroup's moderation queue`, async function(t) {
            if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanList(parentAdmin, subgroup)
        })

        it(`Should NOT let a Parent Group Moderator list a subgroup's moderation queue`, async function(t) {
            if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCannotList(parentModerator, subgroup, 404)
        })

        it(`Should let a Site moderator list a subgroup's moderation queue`, async function(t) {
            if ( ! subgroupsEnabled ) { t.skip(`${SUBGROUPS_FEATURE} feature is not enabled`); return }
            await assertCanList(siteModerator, subgroup)
        })
    })
})
