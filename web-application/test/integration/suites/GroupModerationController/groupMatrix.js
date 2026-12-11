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

/******************************************************************************
 * The groups and users the GroupModeration permission matrices are written
 * against (documentation/testing/test-cases/GroupModeration/{create,read,
 * update}/permissions.md), shared by the three suites that test them: a
 * Public, a Private and a Hidden Group, each with a Public (or Open),
 * Private and Hidden subgroup, and the users in their roles:
 *
 *   user1  Group Admin of every group and subgroup (it made them all).
 *   user2  Group Moderator of every group and subgroup.
 *   user3  Member of every group and subgroup.
 *   user4  Group Admin of the top level groups only: a Parent Group Admin.
 *   user6  Member of the top level groups only: a Parent Group Member.
 *   user7  A member of nothing.
 *
 * Not a spec: the suites require it. The subgroups need the subgroups
 * feature; when it's off, createGroupMatrix() makes only the top level
 * groups, and the subgroup tests skip themselves.
 ******************************************************************************/

const { logout, loginAs } = require('../../../lib/authentication')
const {
    createGroup,
    createSubgroup,
    deleteGroup,
    addConfirmedMember,
    setGroupMemberRole
} = require('../../../lib/groups')
const { isFeatureEnabled } = require('../../../lib/system')

const SUBGROUPS_FEATURE = 'issue-165-subgroups'

// The top level groups, by the headings the matrices give them.
const TOP_LEVEL_GROUPS = {
    'Public Groups': 'open',
    'Private Groups': 'private',
    'Hidden Groups': 'hidden'
}

// The subgroups, by their headings: the heading of their parent, and their
// type. An Open subgroup of a Private or Hidden Group is a 'private-open' or
// 'hidden-open' group, and a Private subgroup of a Hidden Group is
// 'hidden-private'.
const SUBGROUPS = {
    'Public Subgroups of Public Groups': { parent: 'Public Groups', type: 'open' },
    'Private Subgroups of Public Groups': { parent: 'Public Groups', type: 'private' },
    'Hidden Subgroups of Public Groups': { parent: 'Public Groups', type: 'hidden' },
    'Open Subgroups of Private Groups': { parent: 'Private Groups', type: 'private-open' },
    'Private Subgroups of Private Groups': { parent: 'Private Groups', type: 'private' },
    'Hidden Subgroups of Private Groups': { parent: 'Private Groups', type: 'hidden' },
    'Open Subgroups of Hidden Groups': { parent: 'Hidden Groups', type: 'hidden-open' },
    'Private Subgroups of Hidden Groups': { parent: 'Hidden Groups', type: 'hidden-private' },
    'Hidden Subgroups of Hidden Groups': { parent: 'Hidden Groups', type: 'hidden' }
}

/**
 * Log in the matrix's users, by their roles.
 *
 * @returns {Promise<Object>} { admin, moderator, member, parentAdmin,
 * parentMember, nonMember }, each as loginAs() returns them.
 */
const loginMatrixUsers = async function() {
    return {
        admin: await loginAs('user1'),
        moderator: await loginAs('user2'),
        member: await loginAs('user3'),
        parentAdmin: await loginAs('user4'),
        parentMember: await loginAs('user6'),
        nonMember: await loginAs('user7')
    }
}

/**
 * Log the matrix's users out.
 *
 * @param {Object} users From loginMatrixUsers().
 *
 * @returns {Promise<void>}
 */
const logoutMatrixUsers = async function(users) {
    for (const user of Object.values(users)) {
        if ( user ) await logout(user.session)
    }
}

/**
 * Add `moderator` and `member` to `group`, in their roles, as its admin.
 *
 * @param {Object} admin The group's admin, as loginAs() returns them.
 * @param {Group} group
 * @param {Object} moderator
 * @param {Object} member
 *
 * @returns {Promise<void>}
 */
const addModeratorAndMember = async function(admin, group, moderator, member) {
    await addConfirmedMember(admin.session, moderator.session, group.id, moderator.user.id)
    await setGroupMemberRole(admin.session, group.id, moderator.user.id, 'moderator')
    await addConfirmedMember(admin.session, member.session, group.id, member.user.id)
}

/**
 * Make the matrix's groups, through the API, with its users in their roles.
 *
 * @param {Object} users From loginMatrixUsers().
 *
 * @returns {Promise<Object>} { subgroupsEnabled, groups }: whether the
 * subgroups were made, and the groups by their headings ('Public Groups',
 * 'Private Subgroups of Public Groups', ...).
 */
const createGroupMatrix = async function(users) {
    const { admin, moderator, member, parentAdmin, parentMember } = users
    const subgroupsEnabled = await isFeatureEnabled(SUBGROUPS_FEATURE)
    const groups = {}

    for (const heading of Object.keys(TOP_LEVEL_GROUPS)) {
        const type = TOP_LEVEL_GROUPS[heading]

        // Anyone may post in an Open group. In the others, only members may.
        let postPermissions = 'members'
        if ( type === 'open' ) {
            postPermissions = 'anyone'
        }

        const group = await createGroup(admin.session, { type: type, postPermissions: postPermissions })
        groups[heading] = group

        await addModeratorAndMember(admin, group, moderator, member)
        await addConfirmedMember(admin.session, parentAdmin.session, group.id, parentAdmin.user.id)
        await setGroupMemberRole(admin.session, group.id, parentAdmin.user.id, 'admin')
        await addConfirmedMember(admin.session, parentMember.session, group.id, parentMember.user.id)
    }

    if ( subgroupsEnabled ) {
        for (const heading of Object.keys(SUBGROUPS)) {
            const subgroup = SUBGROUPS[heading]
            const parent = groups[subgroup.parent]

            const group = await createSubgroup(admin.session, parent.id, subgroup.type)
            groups[heading] = group
            await addModeratorAndMember(admin, group, moderator, member)
        }
    }

    return { subgroupsEnabled: subgroupsEnabled, groups: groups }
}

/**
 * Delete the matrix's groups: the subgroups, then their parents.
 *
 * @param {Object} users From loginMatrixUsers().
 * @param {Object} groups From createGroupMatrix().
 *
 * @returns {Promise<void>}
 */
const deleteGroupMatrix = async function(users, groups) {
    for (const heading of [ ...Object.keys(SUBGROUPS), ...Object.keys(TOP_LEVEL_GROUPS) ]) {
        if ( groups[heading] ) {
            await deleteGroup(users.admin.session, groups[heading].id)
        }
    }
}

module.exports = {
    SUBGROUPS_FEATURE: SUBGROUPS_FEATURE,
    TOP_LEVEL_GROUPS: TOP_LEVEL_GROUPS,
    SUBGROUPS: SUBGROUPS,
    loginMatrixUsers: loginMatrixUsers,
    logoutMatrixUsers: logoutMatrixUsers,
    createGroupMatrix: createGroupMatrix,
    deleteGroupMatrix: deleteGroupMatrix
}
