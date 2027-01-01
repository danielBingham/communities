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

const { initialize, login, logout, loginAs, getSessionUser, useAuthHeader } = require('../../../../lib/authentication')
const { createSuiteUsers, deleteSuiteUsers, createTestUsers } = require('../../../../lib/testUsers')
const { fetchEndpoint } = require('../../../../lib/fetchEndpoint')
const { uniqueEmail, uniquePassword, getUser, patchUser } = require('../../../../lib/users')
const { openSocket, ping, waitForClose, closeSocket } = require('../../../../lib/socket')

// The users these tests log in as, or act on.
before(async function() {
    await createSuiteUsers({
        'user-update-api': { name: 'Test User Update API' },
        'user-update-api-unconfirmed': { name: 'Test User Update API Unconfirmed', status: 'unconfirmed' }
    })
})

after(async function() {
    await deleteSuiteUsers()
})

// The account fields a user changes for themselves through PATCH /user/:id:
// their username (never), their status (never), and their email and password
// (only after re-entering their current password, as `oldPassword`).
describe('PATCH /user/:id', function() {

    describe('Account fields', function() {

        // Whose changes are all refused. The tests whose changes aren't each
        // create a user of their own.
        let user = null

        before(async function() {
            user = await loginAs('user-update-api')
        })

        after(async function() {
            await logout(user.session)
        })

        /**
         * Check that the server refused a change as invalid, naming `field`
         * as the reason.
         *
         * @param {Object} response The fetchEndpoint() result.
         * @param {string} field    The field it refused, such as 'username'.
         */
        const assertRefusedField = function(response, field) {
            assert.equal(response.status, 400, `Expected 400 but got ${response.status}: ${JSON.stringify(response.content)}`)
            assert.equal(response.content?.error?.type, 'invalid')
            assert.match(response.content.error.message, new RegExp(`'${field}'`))
        }

        /**
         * Get a user as they see themselves, private fields and all.
         *
         * @param {Object} account  From loginAs().
         *
         * @returns {Promise<User>}
         */
        const getSelf = async function(account) {
            const response = await getUser(account.session, account.user.id)
            assert.equal(response.status, 200)
            return response.content.entity
        }

        /**
         * Try logging in, and say whether it worked. A login that works is
         * logged out again.
         *
         * @param {string} email
         * @param {string} password
         *
         * @returns {Promise<boolean>}
         */
        const canLogIn = async function(email, password) {
            const session = await initialize()
            const response = await fetchEndpoint('POST', '/authentication', {
                session: session,
                body: { email: email, password: password }
            })
            useAuthHeader(response, session)

            const loggedIn = response.ok && response.content?.session?.user !== undefined
            if ( loggedIn ) {
                await logout(session)
            }
            return loggedIn
        }

        describe('Username', function() {
            it(`Should refuse a user's change to their own username`, async function() {
                const username = `${user.user.username}-renamed`

                const response = await patchUser(user.session, user.user.id, { id: user.user.id, username: username })

                assertRefusedField(response, 'username')
                assert.equal((await getSelf(user)).username, user.user.username)
            })

            it(`Should refuse a user's change to their own username, even after re-entering their password`, async function() {
                const username = `${user.user.username}-renamed`

                const response = await patchUser(user.session, user.user.id, {
                    id: user.user.id,
                    oldPassword: user.fixture.password,
                    username: username
                })

                assertRefusedField(response, 'username')
                assert.equal((await getSelf(user)).username, user.user.username)
            })
        })

        describe('Status', function() {
            let unconfirmed = null

            before(async function() {
                unconfirmed = await loginAs('user-update-api-unconfirmed')
            })

            after(async function() {
                await logout(unconfirmed.session)
            })

            it(`Should refuse to let a user who hasn't confirmed their email confirm it by setting their status`, async function() {
                const response = await patchUser(unconfirmed.session, unconfirmed.user.id, {
                    id: unconfirmed.user.id,
                    status: 'confirmed'
                })

                assertRefusedField(response, 'status')
                assert.equal((await getSelf(unconfirmed)).status, 'unconfirmed')
            })

            it(`Should refuse to let a user set their status, even after re-entering their password`, async function() {
                const response = await patchUser(unconfirmed.session, unconfirmed.user.id, {
                    id: unconfirmed.user.id,
                    oldPassword: unconfirmed.fixture.password,
                    status: 'confirmed'
                })

                assertRefusedField(response, 'status')
                assert.equal((await getSelf(unconfirmed)).status, 'unconfirmed')
            })
        })

        describe('Email and password', function() {
            it(`Should let a user change their email after re-entering their password, leaving the new address to confirm`, async function(t) {
                await createTestUsers(t, { 'user-update-api-email': { name: 'Test User Update API Email' } })
                const changing = await loginAs('user-update-api-email')
                try {
                    const email = uniqueEmail('changed-email')

                    const response = await patchUser(changing.session, changing.user.id, {
                        id: changing.user.id,
                        oldPassword: changing.fixture.password,
                        email: email
                    })

                    assert.equal(response.status, 200, `Expected 200 but got ${response.status}: ${JSON.stringify(response.content)}`)
                    const self = await getSelf(changing)
                    assert.equal(self.email, email)
                    assert.equal(self.status, 'unconfirmed')
                } finally {
                    await logout(changing.session)
                }
            })

            it(`Should let a user change their password after re-entering it, ending their other sessions`, async function(t) {
                await createTestUsers(t, { 'user-update-api-password': { name: 'Test User Update API Password' } })
                const changing = await loginAs('user-update-api-password')
                const otherSession = await initialize()
                await login({ email: changing.fixture.email, password: changing.fixture.password }, otherSession)
                const socket = await openSocket(changing.session)
                const otherSocket = await openSocket(otherSession)
                t.after(() => Promise.all([ closeSocket(socket), closeSocket(otherSocket) ]))
                try {
                    const password = uniquePassword()

                    const response = await patchUser(changing.session, changing.user.id, {
                        id: changing.user.id,
                        oldPassword: changing.fixture.password,
                        password: password
                    })

                    assert.equal(response.status, 200, `Expected 200 but got ${response.status}: ${JSON.stringify(response.content)}`)

                    // The session that changed it stays logged in; the other
                    // one doesn't.
                    assert.equal((await getSessionUser(changing.session))?.id, changing.user.id)
                    assert.equal(await getSessionUser(otherSession), null)
                    await waitForClose(otherSocket)
                    await ping(socket)

                    assert.equal(await canLogIn(changing.fixture.email, password), true, `Expected the new password to work.`)
                    assert.equal(await canLogIn(changing.fixture.email, changing.fixture.password), false, `Expected the old password not to work.`)
                } finally {
                    await logout(changing.session)
                }
            })

            it(`Should refuse a change to a user's email that doesn't re-enter their password`, async function() {
                const response = await patchUser(user.session, user.user.id, {
                    id: user.user.id,
                    email: uniqueEmail('refused-email')
                })

                assertRefusedField(response, 'email')
                assert.equal((await getSelf(user)).email, user.fixture.email)
            })

            it(`Should refuse a change to a user's password that doesn't re-enter it`, async function() {
                const response = await patchUser(user.session, user.user.id, {
                    id: user.user.id,
                    password: uniquePassword()
                })

                assertRefusedField(response, 'password')
                assert.equal(await canLogIn(user.fixture.email, user.fixture.password), true, `Expected the password to be unchanged.`)
            })

            it(`Should refuse a change to a user's email when the password they re-enter is wrong`, async function() {
                const response = await patchUser(user.session, user.user.id, {
                    id: user.user.id,
                    oldPassword: uniquePassword(),
                    email: uniqueEmail('wrong-password')
                })

                assert.equal(response.status, 403, `Expected 403 but got ${response.status}: ${JSON.stringify(response.content)}`)
                assert.equal(response.content?.error?.type, 'not-authorized')
                assert.equal((await getSelf(user)).email, user.fixture.email)
            })

            it(`Should say to wait once they've re-entered the wrong password too many times`, async function(t) {
                await createTestUsers(t, { 'user-update-api-lockout': { name: 'Test User Update API Lockout' } })
                const locked = await loginAs('user-update-api-lockout')
                const change = (oldPassword) => patchUser(locked.session, locked.user.id, {
                    id: locked.user.id,
                    oldPassword: oldPassword,
                    password: uniquePassword()
                })

                for (let attempt = 1; attempt <= 10; attempt++) {
                    assert.equal((await change(uniquePassword())).status, 403)
                }

                const response = await change(locked.fixture.password)
                assert.equal(response.status, 429, `Expected 429 but got ${response.status}: ${JSON.stringify(response.content)}`)
                assert.equal(response.content?.error?.type, 'authentication-timeout')
                await logout(locked.session)
            })
        })
    })
})
