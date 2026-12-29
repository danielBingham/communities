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
 * The groups and users the PostComment group permission suites are written
 * against: one top level group, and a subgroup of it of each type it can
 * have, each with a post and a comment on it.
 *
 * Each suite tests one top level group and its subgroups, and makes its own,
 * so the suites are small and can run at the same time:
 *
 *   creator             Made the groups, the posts and the comments. Only for
 *                       setting up: the tests act as the others.
 *   topLevelAdmin       Group Admin of the top level group only.
 *   topLevelModerator   Group Moderator of the top level group only.
 *   topLevelMember      Member of the top level group only.
 *   subgroupAdmin       Group Admin of every subgroup, but not in the top
 *   subgroupModerator   level group. The same goes for the next two: Group
 *   subgroupMember      Moderator and Member of every subgroup.
 *   invited             Invited to every group, and hasn't answered.
 *   banned              Banned from every group.
 *   nonMember           In none of them.
 *   siteModerator       A site moderator, in none of them.
 *
 * So in a subgroup's tests the topLevel users are its Parent Group's admin,
 * moderator and member, with no part in the subgroup itself.
 *
 * Who can see a group's posts, and so their comments, is decided by
 * canViewGroupPost() (packages/shared/permissions/GroupPost). Parent Group
 * Admins can moderate every kind of subgroup, so they can always see the
 * posts; Parent Group Moderators have no more than any other member of the
 * parent.
 *
 * Not a spec: the suites require it. The subgroups need the subgroups
 * feature; when it's off, only the top level group is made, and the subgroup
 * tests skip themselves.
 ******************************************************************************/

const { loginAs } = require('../../../lib/authentication')
const {
    createGroup,
    createSubgroup,
    deleteGroup,
    inviteToGroup,
    addConfirmedMember,
    setGroupMemberRole,
    setGroupMemberStatus
} = require('../../../lib/groups')
const { createGroupPost } = require('../../../lib/posts')
const { addComment } = require('../../../lib/postComments')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../lib/testUsers')
const { isFeatureEnabled } = require('../../../lib/system')

const SUBGROUPS_FEATURE = 'issue-165-subgroups'

// The top level groups, by the headings the matrices give them: their type,
// and the subgroups each can have, by their own headings, with their types.
// An Open subgroup of a Private or Hidden Group is a 'private-open' or
// 'hidden-open' group, and a Private subgroup of a Hidden Group is
// 'hidden-private'.
const GROUPS = {
    'Public Groups': {
        type: 'open',
        subgroups: {
            'Public Subgroups of Public Groups': 'open',
            'Private Subgroups of Public Groups': 'private',
            'Hidden Subgroups of Public Groups': 'hidden'
        }
    },
    'Private Groups': {
        type: 'private',
        subgroups: {
            'Open Subgroups of Private Groups': 'private-open',
            'Private Subgroups of Private Groups': 'private',
            'Hidden Subgroups of Private Groups': 'hidden'
        }
    },
    'Hidden Groups': {
        type: 'hidden',
        subgroups: {
            'Open Subgroups of Hidden Groups': 'hidden-open',
            'Private Subgroups of Hidden Groups': 'hidden-private',
            'Hidden Subgroups of Hidden Groups': 'hidden'
        }
    }
}

/**
 * Give a group its admin, moderator and member, and its invited and banned
 * users.
 *
 * @param {Object} users The matrix's users.
 * @param {Group} group
 * @param {Object} roles Who has each role, as loginAs() returns
 * them: `{ admin, moderator, member }`.
 *
 * @returns {Promise<void>}
 */
const addGroupMembers = async function(users, group, roles) {
    const { creator, invited, banned } = users

    await addConfirmedMember(creator.session, roles.admin.session, group.id, roles.admin.user.id)
    await setGroupMemberRole(creator.session, group.id, roles.admin.user.id, 'admin')

    await addConfirmedMember(creator.session, roles.moderator.session, group.id, roles.moderator.user.id)
    await setGroupMemberRole(creator.session, group.id, roles.moderator.user.id, 'moderator')

    await addConfirmedMember(creator.session, roles.member.session, group.id, roles.member.user.id)

    await inviteToGroup(creator.session, group.id, invited.user.id)

    await addConfirmedMember(creator.session, banned.session, group.id, banned.user.id)
    await setGroupMemberStatus(creator.session, group.id, banned.user.id, 'banned')
}

/**
 * Make a top level group and its subgroups, with the matrix's users in their
 * roles, and a post by the creator in each, with a comment of theirs.
 *
 * @param {string} topLevelHeading The top level group's heading in GROUPS:
 * 'Public Groups', 'Private Groups' or 'Hidden Groups'.
 *
 * @returns {Promise<Object>} `{ subgroupsEnabled, users, groups, posts,
 * comments }`: whether the subgroups were made, the users by role, and the
 * groups, posts and comments by the groups' headings.
 */
const createGroupMatrix = async function(topLevelHeading) {
    const { type, subgroups } = GROUPS[topLevelHeading]

    await createSuiteUsers({
        'creator': { name: 'Test Creator' },
        'top-level-admin': { name: 'Test Top Level Admin' },
        'top-level-moderator': { name: 'Test Top Level Moderator' },
        'top-level-member': { name: 'Test Top Level Member' },
        'subgroup-admin': { name: 'Test Subgroup Admin' },
        'subgroup-moderator': { name: 'Test Subgroup Moderator' },
        'subgroup-member': { name: 'Test Subgroup Member' },
        'invited': { name: 'Test Invited' },
        'banned': { name: 'Test Banned' },
        'non-member': { name: 'Test Non Member' },
        'site-moderator': { name: 'Test Site Moderator', siteRole: 'moderator' }
    })
    const users = {
        creator: await loginAs('creator'),
        topLevelAdmin: await loginAs('top-level-admin'),
        topLevelModerator: await loginAs('top-level-moderator'),
        topLevelMember: await loginAs('top-level-member'),
        subgroupAdmin: await loginAs('subgroup-admin'),
        subgroupModerator: await loginAs('subgroup-moderator'),
        subgroupMember: await loginAs('subgroup-member'),
        invited: await loginAs('invited'),
        banned: await loginAs('banned'),
        nonMember: await loginAs('non-member'),
        siteModerator: await loginAs('site-moderator')
    }
    const matrix = { subgroupsEnabled: false, users: users, groups: {}, posts: {}, comments: {} }

    try {
        const { creator } = users

        const topLevelGroup = await createGroup(creator.session, { type: type, postPermissions: 'members' })
        matrix.groups[topLevelHeading] = topLevelGroup
        await addGroupMembers(users, topLevelGroup, {
            admin: users.topLevelAdmin,
            moderator: users.topLevelModerator,
            member: users.topLevelMember
        })

        matrix.subgroupsEnabled = await isFeatureEnabled(SUBGROUPS_FEATURE)
        if ( matrix.subgroupsEnabled ) {
            for (const heading of Object.keys(subgroups)) {
                const subgroup = await createSubgroup(creator.session, topLevelGroup.id, subgroups[heading], {
                    postPermissions: 'members'
                })
                matrix.groups[heading] = subgroup
                await addGroupMembers(users, subgroup, {
                    admin: users.subgroupAdmin,
                    moderator: users.subgroupModerator,
                    member: users.subgroupMember
                })
            }
        }

        for (const heading of Object.keys(matrix.groups)) {
            const group = matrix.groups[heading]
            const post = await createGroupPost(creator.session, creator.user.id, group.id, group.type)
            matrix.posts[heading] = post
            matrix.comments[heading] = await addComment(creator.session, post.id, `A comment in the ${heading}.`)
        }
    } catch (error) {
        // The suite never gets the matrix, so it can't delete the groups.
        await deleteGroupMatrix(matrix)
        throw error
    }

    return matrix
}

/**
 * Delete the matrix's groups, the subgroups before their parent, and then its
 * users.
 *
 * @param {Object|null} matrix From createGroupMatrix(), or null if it failed.
 *
 * @returns {Promise<void>}
 */
const deleteGroupMatrix = async function(matrix) {
    if ( matrix !== null ) {
        // They were made parent first.
        const headings = Object.keys(matrix.groups).reverse()
        for (const heading of headings) {
            await deleteGroup(matrix.users.creator.session, matrix.groups[heading].id)
        }
    }

    await deleteSuiteUsers()
}

module.exports = {
    SUBGROUPS_FEATURE: SUBGROUPS_FEATURE,
    createGroupMatrix: createGroupMatrix,
    deleteGroupMatrix: deleteGroupMatrix
}
