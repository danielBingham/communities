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
const { getFixture } = require('../../../../lib/fixtures')
const { getUsers } = require('../../../../lib/users')

// The users these tests log in as, or act on.
before(async function() {
    await createSuiteUsers({
        'user1': { name: 'Test User1' },
        'user-banned': { name: 'Test User Banned', status: 'banned' },
        'user-unconfirmed': { name: 'Test User Unconfirmed', status: 'unconfirmed' },
        'user-site-moderator': { name: 'Test User Site Moderator', siteRole: 'moderator' },
        'user-site-admin': { name: 'Test User Site Admin', siteRole: 'admin' },
        'user-invited': { name: 'Test User Invited', status: 'invited' }
    })
})

after(async function() {
    await deleteSuiteUsers()
})

// GET /users?admin=true is the admin user list: every account, whatever its
// status, with its private fields. Only site admins may list it.
// (sortByActivity.spec.js covers listing it by when each user was last
// active.)
describe('GET /users?admin=true', function() {

    let admin = null

    before(async function() {
        admin = await loginAs('user-site-admin')
    })

    after(async function() {
        await logout(admin.session)
    })

    /**
     * Find a fixture in the admin user list, by its email, and return it as
     * the list gives it.
     *
     * @param {string} key  The fixture's key.
     *
     * @returns {Promise<User>}
     */
    const findInAdminList = async function(key) {
        const fixture = getFixture(key)
        const response = await getUsers(admin.session, { admin: true, email: fixture.email })
        assert.equal(response.status, 200, `Expected 200 but got ${response.status}: ${JSON.stringify(response.content)}`)

        const user = response.content.dictionary[fixture.id]
        assert.ok(user, `Expected ${key} in the admin user list.`)
        return user
    }

    it(`Should let a site admin list users with their account status`, async function() {
        assert.equal((await findInAdminList('user1')).status, 'confirmed')
        assert.equal((await findInAdminList('user-unconfirmed')).status, 'unconfirmed')
        assert.equal((await findInAdminList('user-invited')).status, 'invited')
        assert.equal((await findInAdminList('user-banned')).status, 'banned')
    })

    it(`Should refuse a site moderator's request for the admin user list`, async function() {
        const moderator = await loginAs('user-site-moderator')
        try {
            const response = await getUsers(moderator.session, { admin: true })

            assert.equal(response.status, 403)
            assert.equal(response.content?.error?.type, 'not-authorized')
        } finally {
            await logout(moderator.session)
        }
    })

    it(`Should refuse a user's request for the admin user list`, async function() {
        const user = await loginAs('user1')
        try {
            const response = await getUsers(user.session, { admin: true })

            assert.equal(response.status, 403)
            assert.equal(response.content?.error?.type, 'not-authorized')
        } finally {
            await logout(user.session)
        }
    })
})
