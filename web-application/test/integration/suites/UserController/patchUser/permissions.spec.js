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
const { createSuiteUsers, deleteSuiteUsers, createTestUsers } = require('../../../../lib/testUsers')
const { getFixture } = require('../../../../lib/fixtures')
const { getUser, patchUser } = require('../../../../lib/users')
const { openSocket, waitForClose, closeSocket } = require('../../../../lib/socket')

// The users these tests log in as, or act on.
before(async function() {
    await createSuiteUsers({
        'user1': { name: 'Test User1' },
        'user-site-moderator': { name: 'Test User Site Moderator', siteRole: 'moderator' },
        'user-site-admin': { name: 'Test User Site Admin', siteRole: 'admin' },
        'user-update-api-target': { name: 'Test User Update API Target' }
    })
})

after(async function() {
    await deleteSuiteUsers()
})

// Who may update whom through PATCH /user/:id. A user may update themselves,
// and a site admin anyone; nobody else may update anyone.
//
// The refused requests all try to rename user-update-api-target. The tests
// whose updates aren't refused each create the user they update.
describe('PATCH /user/:id', function() {

    describe('Profiles and settings', function() {

        let admin = null
        let target = null

        before(async function() {
            admin = await loginAs('user-site-admin')
            target = await loginAs('user-update-api-target')
        })

        after(async function() {
            await logout(target.session)
            await logout(admin.session)
        })

        /**
         * Check that the server refused a request with this status and error
         * type.
         *
         * @param {Object} response The fetchEndpoint() result.
         * @param {number} status
         * @param {string} type
         */
        const assertRefused = function(response, status, type) {
            assert.equal(response.status, status, `Expected ${status} but got ${response.status}: ${JSON.stringify(response.content)}`)
            assert.equal(response.content?.error?.type, type)
        }

        /**
         * Check that the target still has the name it was created with.
         */
        const assertTargetNotRenamed = async function() {
            const response = await getUser(admin.session, target.user.id)
            assert.equal(response.status, 200)
            assert.equal(response.content.entity.name, target.fixture.name, `Expected the target not to have been renamed.`)
        }

        it(`Should reject an unauthenticated request`, async function() {
            const visitor = await initialize()
            const name = 'Renamed By A Visitor'

            const response = await patchUser(visitor, target.user.id, { id: target.user.id, name: name })

            assertRefused(response, 401, 'not-authenticated')
            await assertTargetNotRenamed()
        })

        it(`Should let a user update their own profile and settings`, async function(t) {
            await createTestUsers(t, { 'user-update-api': { name: 'Test User Update API' } })
            const user = await loginAs('user-update-api')
            try {
                const update = {
                    id: user.user.id,
                    name: 'Test User Update API Renamed',
                    about: 'About me, as updated by the test suite.',
                    privacyViewFriends: 'friends',
                    // PATCH replaces the settings whole, so send them all.
                    settings: { ...user.user.settings, showInfo: true }
                }

                const response = await patchUser(user.session, user.user.id, update)

                assert.equal(response.status, 200, `Expected 200 but got ${response.status}: ${JSON.stringify(response.content)}`)

                // Read it back, as the user sees themselves.
                const readBack = await getUser(user.session, user.user.id)
                assert.equal(readBack.status, 200)
                const entity = readBack.content.entity
                assert.equal(entity.name, update.name)
                assert.equal(entity.about, update.about)
                assert.equal(entity.privacyViewFriends, update.privacyViewFriends)
                assert.deepEqual(entity.settings, update.settings)
            } finally {
                await logout(user.session)
            }
        })

        it(`Should refuse to let a user update another user`, async function() {
            const user = await loginAs('user1')
            try {
                const name = 'Renamed By Another User'

                const response = await patchUser(user.session, target.user.id, { id: target.user.id, name: name })

                assertRefused(response, 403, 'not-authorized')
                await assertTargetNotRenamed()
            } finally {
                await logout(user.session)
            }
        })

        // The route must name the same user as the body, so a user can't
        // update someone else by sending their own route.
        it(`Should refuse an update whose body names another user than its route`, async function() {
            const user = await loginAs('user1')
            try {
                const name = 'Renamed Through Another Route'

                const response = await patchUser(user.session, user.user.id, { id: target.user.id, name: name })

                assertRefused(response, 403, 'not-authorized')
                await assertTargetNotRenamed()
            } finally {
                await logout(user.session)
            }
        })

        it(`Should refuse to let a site moderator update another user`, async function() {
            const moderator = await loginAs('user-site-moderator')
            try {
                const name = 'Renamed By A Site Moderator'

                const response = await patchUser(moderator.session, target.user.id, { id: target.user.id, name: name })

                assertRefused(response, 403, 'not-authorized')
                await assertTargetNotRenamed()
            } finally {
                await logout(moderator.session)
            }
        })

        it(`Should let a site admin update another user's profile`, async function(t) {
            await createTestUsers(t, { 'user-update-api-by-admin': { name: 'Test User Update API By Admin' } })
            const updated = getFixture('user-update-api-by-admin')
            const name = 'Renamed By The Site Admin'

            const response = await patchUser(admin.session, updated.id, { id: updated.id, name: name })

            assert.equal(response.status, 200, `Expected 200 but got ${response.status}: ${JSON.stringify(response.content)}`)
            const readBack = await getUser(admin.session, updated.id)
            assert.equal(readBack.content.entity.name, name)
        })

        it(`Should let a site admin ban another user, ending their sessions`, async function(t) {
            await createTestUsers(t, { 'user-update-api-banned': { name: 'Test User Update API Banned' } })
            const banned = await loginAs('user-update-api-banned')
            const socket = await openSocket(banned.session)
            t.after(() => closeSocket(socket))

            const response = await patchUser(admin.session, banned.user.id, { id: banned.user.id, status: 'banned' })

            assert.equal(response.status, 200, `Expected 200 but got ${response.status}: ${JSON.stringify(response.content)}`)
            assert.equal(response.content.entity.status, 'banned')

            // Their session is gone, so it can't read even their own profile.
            const ownProfile = await getUser(banned.session, banned.user.id)
            assertRefused(ownProfile, 401, 'not-authenticated')

            // Nor can the socket they had open go on receiving their events.
            await waitForClose(socket)
        })

        it(`Should refuse to let a site admin change another user's username`, async function() {
            const username = `${target.user.username}-renamed`

            const response = await patchUser(admin.session, target.user.id, { id: target.user.id, username: username })

            assertRefused(response, 400, 'invalid')
            assert.match(response.content.error.message, /'username'/)
            const readBack = await getUser(admin.session, target.user.id)
            assert.equal(readBack.content.entity.username, target.user.username)
        })
    })
})
