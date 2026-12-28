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
const { isFeatureEnabled } = require('../../../../lib/system')
const { getUsers } = require('../../../../lib/users')
const { openSocket, closeSocket } = require('../../../../lib/socket')
const { ACTIVITY_TRACKING_FEATURE, waitFor } = require('../../../../lib/stats')

// The users these tests log in as, or act on.
before(async function() {
    await createSuiteUsers({
        'user1': { name: 'Test User1' },
        'user8': { name: 'Test User8' },
        'user-site-admin': { name: 'Test User Site Admin', siteRole: 'admin' }
    })
})

after(async function() {
    await deleteSuiteUsers()
})

// GET /users?sort=active orders the admin user list by when each user was
// last active, most recent first, and is ignored anywhere else.  user8 opens
// a socket first, so at least one user on the first page has been active.
describe('GET /users?sort=active', function() {

    let enabled = false
    let user = null
    let admin = null
    let activeUser = null
    let socket = null

    before(async function() {
        enabled = await isFeatureEnabled(ACTIVITY_TRACKING_FEATURE)

        user = await loginAs('user1')
        admin = await loginAs('user-site-admin')
        activeUser = await loginAs('user8')

        if ( enabled ) {
            socket = await openSocket(activeUser.session)

            // The server records activity without waiting for it.
            await waitFor(async () => {
                const response = await getUsers(admin.session, { admin: true, username: activeUser.user.username })
                return response.content?.dictionary?.[activeUser.user.id]?.activeDate !== null
            })
        }
    })

    after(async function() {
        await closeSocket(socket)

        await logout(user.session)
        await logout(admin.session)
        await logout(activeUser.session)
    })

    /**
     * The page's users, in the order the response lists them.
     *
     * @param {Object} response A GET /users fetchEndpoint() result.
     *
     * @returns {User[]}
     */
    const usersInOrder = function(response) {
        return response.content.list.map((id) => response.content.dictionary[id])
    }

    it(`Should list the most recently active users first in the admin list, with never-active users last`, async function(t) {
        if ( ! enabled ) { t.skip(`${ACTIVITY_TRACKING_FEATURE} feature is not enabled`); return }

        const response = await getUsers(admin.session, { admin: true, sort: 'active' })
        assert.equal(response.status, 200)

        const users = usersInOrder(response)
        assert.ok(users.length > 0)
        assert.ok(users[0].activeDate, 'The first user should have been active.')

        let seenNull = false
        for(const [ index, listed ] of users.entries()) {
            if ( listed.activeDate === null ) {
                seenNull = true
                continue
            }

            assert.ok( ! seenNull, `User(${listed.id}), who has been active, should come before users who haven't.`)
            if ( index > 0 ) {
                assert.ok(new Date(listed.activeDate) <= new Date(users[index-1].activeDate),
                    `User(${listed.id}) should not have been active more recently than the user before them.`)
            }
        }
    })

    it(`Should ignore the activity sort outside the admin list`, async function(t) {
        if ( ! enabled ) { t.skip(`${ACTIVITY_TRACKING_FEATURE} feature is not enabled`); return }

        const response = await getUsers(user.session, { sort: 'active' })
        assert.equal(response.status, 200)

        // Newest first, as for an unknown sort, and nobody's activity shown.
        // (Postgres puts a NULL created_date first when sorting descending,
        // so a user without one isn't compared.)
        const users = usersInOrder(response)
        for(const [ index, listed ] of users.entries()) {
            assert.equal(listed.activeDate ?? null, null, `User(${listed.id})'s activeDate should not be shown.`)
            if ( index > 0 && listed.createdDate && users[index-1].createdDate ) {
                assert.ok(new Date(listed.createdDate) <= new Date(users[index-1].createdDate),
                    `User(${listed.id}) should not have joined after the user before them.`)
            }
        }
    })
})
