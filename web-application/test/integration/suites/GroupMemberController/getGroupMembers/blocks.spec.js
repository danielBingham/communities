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

const { logout, loginAs } = require('../../../../lib/authentication')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../../lib/testUsers')
const {
    createGroup,
    deleteGroup,
    getGroupMember,
    getGroupMembers,
    addConfirmedMember,
    setGroupMemberRole
} = require('../../../../lib/groups')
const { blockUser, clearRelationships } = require('../../../../lib/relationships')

// The users these tests log in as, or act on.
before(async function() {
    await createSuiteUsers({
        'user1': { name: 'Test User1' },
        'user2': { name: 'Test User2' },
        'user3': { name: 'Test User3' },
        'user4': { name: 'Test User4' },
        'user5': { name: 'Test User5' },
        'user6': { name: 'Test User6' }
    })
})

after(async function() {
    await deleteSuiteUsers()
})

// ============================================================================
// Blocks in a group's member list.
//
// A member doesn't see, in the list, the members who have blocked them, nor
// the members they have blocked.  The group's moderators and admins see every
// member, blocks or no: you can't stay in a group by blocking its moderators.
//
// The group is Open, with User1 as its admin, User2 as its moderator, and
// User3, User4, User5 and User6 as its members.  The blocks:
//
//     User4 has blocked User3, User2 and User1.
//     User3 has blocked User5.
//     User2 has blocked User5.
//
// User6 is in no block, so User3 sees them: the list isn't simply empty.
//
// GET /group/:groupId/member/:userId follows the same rule (its own tests are
// in getGroupMember.spec.js); the last test here checks the two agree for
// every viewer and member in the group.
// ============================================================================

describe('GET /group/:groupId/members', function() {

    let admin = null
    let moderator = null
    let viewer = null
    let blocker = null
    let blocked = null
    let bystander = null

    let group = null

    before(async function() {
        admin = await loginAs('user1')
        moderator = await loginAs('user2')
        viewer = await loginAs('user3')
        blocker = await loginAs('user4')
        blocked = await loginAs('user5')
        bystander = await loginAs('user6')

        await clearRelationships([ admin, moderator, viewer, blocker, blocked, bystander ])

        group = await createGroup(admin.session, { type: 'open' })
        await addConfirmedMember(admin.session, moderator.session, group.id, moderator.user.id)
        await setGroupMemberRole(admin.session, group.id, moderator.user.id, 'moderator')
        for (const member of [ viewer, blocker, blocked, bystander ]) {
            await addConfirmedMember(admin.session, member.session, group.id, member.user.id)
        }

        await blockUser(blocker.session, blocker.user.id, viewer.user.id)
        await blockUser(blocker.session, blocker.user.id, moderator.user.id)
        await blockUser(blocker.session, blocker.user.id, admin.user.id)
        await blockUser(viewer.session, viewer.user.id, blocked.user.id)
        await blockUser(moderator.session, moderator.user.id, blocked.user.id)
    })

    after(async function() {
        if ( group ) {
            await deleteGroup(admin.session, group.id)
        }
        await clearRelationships([ admin, moderator, viewer, blocker, blocked, bystander ])

        for (const user of [ admin, moderator, viewer, blocker, blocked, bystander ]) {
            if ( user ) await logout(user.session)
        }
    })

    /**
     * Fetch the group's member list as `user`, and get the user ids of the
     * members it lists, sorted, and its meta.
     *
     * @param {Object} user As loginAs() returns them.
     * @param {Object} [query] The list's query parameters.
     *
     * @returns {Promise<{ userIds: string[], meta: Object }>}
     */
    const listMembers = async function(user, query = {}) {
        const response = await getGroupMembers(user.session, group.id, query)
        assert.equal(response.status, 200, `GET /group/:groupId/members failed: ${JSON.stringify(response.content)}`)
        const userIds = response.content.list.map((id) => response.content.dictionary[id].userId)
        return { userIds: userIds.sort(), meta: response.content.meta }
    }

    /**
     * Get the user ids of `users`, sorted, to compare with a list's.
     *
     * @param {Object[]} users As loginAs() returns them.
     *
     * @returns {string[]}
     */
    const idsOf = function(users) {
        return users.map((user) => user.user.id).sort()
    }

    describe('for members', function() {

        it(`Should omit members who have blocked the member`, async function() {
            const { userIds } = await listMembers(viewer)
            assert.equal(userIds.includes(blocker.user.id), false, `Expected User4, who blocked User3, to be left out.`)
        })

        it(`Should omit members the member has blocked`, async function() {
            const { userIds } = await listMembers(viewer)
            assert.equal(userIds.includes(blocked.user.id), false, `Expected User5, whom User3 blocked, to be left out.`)
        })

        it(`Should list every other member, and the member themselves, and count only them`, async function() {
            const { userIds, meta } = await listMembers(viewer)
            assert.deepEqual(userIds, idsOf([ admin, moderator, viewer, bystander ]))
            assert.equal(Number(meta.count), 4)
        })

        it(`Should omit them from the confirmed members the client lists`, async function() {
            const { userIds } = await listMembers(viewer, { status: 'member' })
            assert.deepEqual(userIds, idsOf([ admin, moderator, viewer, bystander ]))
        })

        it(`Should omit them when searching by name`, async function() {
            const blockerSearch = await listMembers(viewer, { 'user[name]': blocker.fixture.name })
            assert.equal(blockerSearch.userIds.includes(blocker.user.id), false, `Expected a search for User4 to leave them out.`)

            const blockedSearch = await listMembers(viewer, { 'user[name]': blocked.fixture.name })
            assert.equal(blockedSearch.userIds.includes(blocked.user.id), false, `Expected a search for User5 to leave them out.`)

            // The search still finds the others: every fixture's name is
            // like every other's.
            assert.equal(blockedSearch.userIds.includes(bystander.user.id), true, `Expected a search to find User6.`)
        })

        it(`Should not change what a member in no block sees`, async function() {
            const { userIds } = await listMembers(bystander)
            assert.deepEqual(userIds, idsOf([ admin, moderator, viewer, blocker, blocked, bystander ]))
        })
    })

    describe('for group moderators and admins', function() {

        it(`Should let a group moderator see members who have blocked them`, async function() {
            const { userIds } = await listMembers(moderator)
            assert.equal(userIds.includes(blocker.user.id), true, `Expected User2 to see User4, who blocked them.`)
        })

        it(`Should let a group moderator see members they have blocked`, async function() {
            const { userIds } = await listMembers(moderator)
            assert.equal(userIds.includes(blocked.user.id), true, `Expected User2 to see User5, whom they blocked.`)
        })

        it(`Should let a group admin see members who have blocked them`, async function() {
            const { userIds, meta } = await listMembers(admin)
            assert.deepEqual(userIds, idsOf([ admin, moderator, viewer, blocker, blocked, bystander ]))
            assert.equal(Number(meta.count), 6)
        })
    })

    it(`Should list a member exactly when GET /group/:groupId/member/:userId lets the viewer see them`, async function() {
        const everyone = [ admin, moderator, viewer, blocker, blocked, bystander ]
        for (const user of everyone) {
            const { userIds } = await listMembers(user)
            for (const member of everyone) {
                const single = await getGroupMember(user.session, group.id, member.user.id)
                assert.ok(single.status === 200 || single.status === 404,
                    `GET /group/:groupId/member/:userId returned ${single.status} to ${user.fixture.name} for ${member.fixture.name}.`)
                assert.equal(userIds.includes(member.user.id), single.status === 200,
                    `${user.fixture.name}'s list ${userIds.includes(member.user.id) ? 'INCLUDES' : 'OMITS'} ${member.fixture.name}, `
                    + `but GET /group/:groupId/member/:userId ${single.status === 200 ? 'ALLOWS' : 'DENIES'} them.`)
            }
        }
    })
})
