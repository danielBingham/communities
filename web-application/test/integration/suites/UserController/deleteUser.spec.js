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

const { initialize, logout, loginAs, getSessionUser } = require('../../../lib/authentication')
const { createSuiteUsers, deleteSuiteUsers, createTestUsers } = require('../../../lib/testUsers')
const { createGroup, deleteGroup, getGroup, addConfirmedMember, removeGroupMember } = require('../../../lib/groups')
const { createGroupPost } = require('../../../lib/posts')
const { isFeatureEnabled } = require('../../../lib/system')
const { deleteUser, getUser, findUserByEmail, setUserStatus } = require('../../../lib/users')
const { openSocket, waitForClose, closeSocket } = require('../../../lib/socket')

// The users these tests log in as, or act on.
before(async function() {
    await createSuiteUsers({
        'user1': { name: 'Test User1' },
        'user-site-moderator': { name: 'Test User Site Moderator', siteRole: 'moderator' },
        'user-site-admin': { name: 'Test User Site Admin', siteRole: 'admin' },
        'user-delete-api-target': { name: 'Test User Delete API Target' }
    })
})

after(async function() {
    await deleteSuiteUsers()
})

// The feature that keeps each group's member and post totals.
const ACTIVE_GROUPS_FEATURE = 'feat-484-find-active-groups'

describe('DELETE /user/:id', function() {

    // Each test that deletes or bans an account creates it, and the refused
    // requests all try to delete user-delete-api-target.
    describe('Permissions', function() {

        let admin = null
        let target = null

        before(async function() {
            admin = await loginAs('user-site-admin')
            target = await loginAs('user-delete-api-target')
        })

        after(async function() {
            await logout(target.session)
            await logout(admin.session)
        })

        /**
         * Check that the target account wasn't deleted, as the site admin
         * sees it.
         */
        const assertTargetStillExists = async function() {
            const response = await getUser(admin.session, target.user.id)
            assert.equal(response.status, 200, `Expected the target account to still exist.`)
        }

        /**
         * Check that a deleted account is gone: the site admin can't find
         * its email.
         *
         * @param {Object} fixture  The deleted account's fixture, from
         * loginAs().
         */
        const assertDeleted = async function(fixture) {
            const found = await findUserByEmail(admin.session, fixture.email)
            assert.equal(found, null, `Expected no account with ${fixture.email}.`)
        }

        it(`Should reject an unauthenticated request`, async function() {
            const visitor = await initialize()

            const response = await deleteUser(visitor, target.user.id)

            assert.equal(response.status, 401)
            assert.equal(response.content?.error?.type, 'not-authenticated')
            await assertTargetStillExists()
        })

        it(`Should let a user delete their own account, ending their session`, async function(t) {
            await createTestUsers(t, { 'user-delete-api-self': { name: 'Test User Delete API Self' } })
            const self = await loginAs('user-delete-api-self')
            const socket = await openSocket(self.session)
            t.after(() => closeSocket(socket))

            const response = await deleteUser(self.session, self.user.id)

            assert.equal(response.status, 200)
            await waitForClose(socket)
            assert.equal(await getSessionUser(self.session), null)
            await assertDeleted(self.fixture)
        })

        it(`Should refuse to let a user delete another user`, async function() {
            const user = await loginAs('user1')
            try {
                const response = await deleteUser(user.session, target.user.id)

                assert.equal(response.status, 403)
                assert.equal(response.content?.error?.type, 'not-authorized')
                await assertTargetStillExists()
            } finally {
                await logout(user.session)
            }
        })

        it(`Should refuse to let a site moderator delete another user`, async function() {
            const moderator = await loginAs('user-site-moderator')
            try {
                const response = await deleteUser(moderator.session, target.user.id)

                assert.equal(response.status, 403)
                assert.equal(response.content?.error?.type, 'not-authorized')
                await assertTargetStillExists()
            } finally {
                await logout(moderator.session)
            }
        })

        it(`Should let a site admin delete another user, ending their sessions`, async function(t) {
            await createTestUsers(t, { 'user-delete-api-by-admin': { name: 'Test User Delete API By Admin' } })
            const deleted = await loginAs('user-delete-api-by-admin')
            const socket = await openSocket(deleted.session)
            t.after(() => closeSocket(socket))

            const response = await deleteUser(admin.session, deleted.user.id)

            assert.equal(response.status, 200)
            await waitForClose(socket)
            assert.equal(await getSessionUser(deleted.session), null)
            await assertDeleted(deleted.fixture)
        })

        // Banning someone ends their sessions, and a banned user can't log in
        // again, so their request comes from a session that's gone: the CSRF
        // check (server/csrf.js) refuses it as expired before it reaches
        // UserController. (UserController also refuses a banned user's
        // session with a 403, in case one ever got through.)
        it(`Should refuse to let a banned user delete their own account`, async function(t) {
            await createTestUsers(t, { 'user-delete-api-banned': { name: 'Test User Delete API Banned' } })
            const banned = await loginAs('user-delete-api-banned')
            await setUserStatus(admin.session, banned.user.id, 'banned')

            const response = await deleteUser(banned.session, banned.user.id)

            assert.equal(response.status, 401)
            assert.equal(response.content?.error?.type, 'session-expired')

            const found = await findUserByEmail(admin.session, banned.fixture.email)
            assert.equal(found?.status, 'banned', `Expected the banned account to still exist.`)
        })
    })

    // user1 makes two groups. Another user joins both and posts in both, then
    // leaves the second, and deletes their account.
    describe('Group totals', function() {

        let enabled = false
        let owner = null

        // The groups, to delete when the file is done.
        const groups = []

        before(async function() {
            enabled = await isFeatureEnabled(ACTIVE_GROUPS_FEATURE)

            owner = await loginAs('user1')
        })

        after(async function() {
            for (const group of groups) {
                await deleteGroup(owner.session, group.id)
            }

            await logout(owner.session)
        })

        /**
         * Get a group's member and post totals, as the API gives them.
         *
         * @param {string} groupId
         *
         * @returns {Promise<Object>} `{ totalMembers, totalPosts }`
         */
        const getTotals = async function(groupId) {
            const response = await getGroup(owner.session, groupId)
            assert.equal(response.status, 200)
            return {
                totalMembers: response.content.entity.totalMembers,
                totalPosts: response.content.entity.totalPosts
            }
        }

        it(`Should take a deleted user out of the totals of the groups they were in, and posted in`, async function(t) {
            if ( ! enabled ) { t.skip(`${ACTIVE_GROUPS_FEATURE} feature is not enabled`); return }

            await createTestUsers(t, { 'user-delete-api-member': { name: 'Test User Delete API Member' } })
            const member = await loginAs('user-delete-api-member')

            // A group the user is still in, and has posted in.
            const joined = await createGroup(owner.session)
            groups.push(joined)
            await addConfirmedMember(owner.session, member.session, joined.id, member.user.id)
            await createGroupPost(owner.session, owner.user.id, joined.id)
            await createGroupPost(member.session, member.user.id, joined.id)

            // A group the user posted in, then left: their post stays.
            const left = await createGroup(owner.session)
            groups.push(left)
            await addConfirmedMember(owner.session, member.session, left.id, member.user.id)
            await createGroupPost(owner.session, owner.user.id, left.id)
            await createGroupPost(member.session, member.user.id, left.id)
            await removeGroupMember(owner.session, left.id, member.user.id)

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
})
