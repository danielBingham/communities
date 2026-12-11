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

const { logout, loginAs } = require('../../../lib/authentication')
const { createGroup, deleteGroup, getGroup, addConfirmedMember, removeGroupMember } = require('../../../lib/groups')
const { createGroupPost } = require('../../../lib/posts')
const { isFeatureEnabled } = require('../../../lib/system')
const { deleteUser } = require('../../../lib/users')

// The feature that keeps each group's member and post totals.
const ACTIVE_GROUPS_FEATURE = 'feat-484-find-active-groups'

// user1 makes two groups. user-delete-api joins both and posts in both, then
// leaves the second, and deletes their account.
describe('DELETE /user/:id', function() {

    let enabled = false
    let admin = null
    let member = null

    // The groups, to delete when the file is done.
    const groups = []

    before(async function() {
        enabled = await isFeatureEnabled(ACTIVE_GROUPS_FEATURE)

        admin = await loginAs('user1')
        member = await loginAs('user-delete-api')
    })

    after(async function() {
        for (const group of groups) {
            await deleteGroup(admin.session, group.id)
        }

        await logout(admin.session)
    })

    /**
     * Get a group's member and post totals, as the API gives them.
     *
     * @param {string} groupId
     *
     * @returns {Promise<Object>} `{ totalMembers, totalPosts }`
     */
    const getTotals = async function(groupId) {
        const response = await getGroup(admin.session, groupId)
        assert.equal(response.status, 200)
        return {
            totalMembers: response.content.entity.totalMembers,
            totalPosts: response.content.entity.totalPosts
        }
    }

    it(`Should take a deleted user out of the totals of the groups they were in, and posted in`, async function(t) {
        if ( ! enabled ) { t.skip(`${ACTIVE_GROUPS_FEATURE} feature is not enabled`); return }

        // A group the user is still in, and has posted in.
        const joined = await createGroup(admin.session)
        groups.push(joined)
        await addConfirmedMember(admin.session, member.session, joined.id, member.user.id)
        await createGroupPost(admin.session, admin.user.id, joined.id)
        await createGroupPost(member.session, member.user.id, joined.id)

        // A group the user posted in, then left: their post stays.
        const left = await createGroup(admin.session)
        groups.push(left)
        await addConfirmedMember(admin.session, member.session, left.id, member.user.id)
        await createGroupPost(admin.session, admin.user.id, left.id)
        await createGroupPost(member.session, member.user.id, left.id)
        await removeGroupMember(admin.session, left.id, member.user.id)

        const joinedBefore = await getTotals(joined.id)
        const leftBefore = await getTotals(left.id)
        assert.deepEqual(joinedBefore, { totalMembers: 2, totalPosts: 2 })
        assert.deepEqual(leftBefore, { totalMembers: 1, totalPosts: 2 })

        const response = await deleteUser(member.session, member.user.id)
        assert.equal(response.status, 200)

        // Each group counts only User1, and User1's post.
        assert.deepEqual(await getTotals(joined.id), { totalMembers: 1, totalPosts: 1 })
        assert.deepEqual(await getTotals(left.id), { totalMembers: 1, totalPosts: 1 })
    })
})
