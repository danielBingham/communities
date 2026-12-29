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

const { initialize, logout, loginAs, getSessionUser } = require('../../../../lib/authentication')
const { createSuiteUsers, deleteSuiteUsers, createTestUsers } = require('../../../../lib/testUsers')
const { getFixture } = require('../../../../lib/fixtures')
const { currentToken, verifyMultifactorSetup } = require('../../../../lib/multifactor')
const { patchUser, findUserByEmail } = require('../../../../lib/users')
const { openSocket, waitForClose, closeSocket } = require('../../../../lib/socket')

// The users these tests log in as, or act on.
before(async function() {
    await createSuiteUsers({
        'user-site-admin': { name: 'Test User Site Admin', siteRole: 'admin' },
        'user-update-api-mfa-target': { name: 'Test User Update API MFA Target', multifactor: 'enabled' }
    })
})

after(async function() {
    await deleteSuiteUsers()
})

// PATCH /user/:id with `authenticationMultifactorState` starts setting up
// Multifactor Authentication ('pending', which hands back the secret) or
// disables it ('disabled'). Setup finishes with PATCH /authentication and a
// token from the secret. Only the user themselves may do either.
describe('PATCH /user/:id', function() {

    describe('Multifactor Authentication', function() {

        let admin = null

        // Has Multifactor Authentication enabled, and keeps it: the site
        // admin and a visitor try to change it.
        let target = null

        before(async function() {
            admin = await loginAs('user-site-admin')
            target = getFixture('user-update-api-mfa-target')
        })

        after(async function() {
            await logout(admin.session)
        })

        /**
         * Check the target still has Multifactor Authentication enabled, as
         * the site admin's user list shows it.
         */
        const assertTargetStillEnabled = async function() {
            const found = await findUserByEmail(admin.session, target.email)
            assert.equal(found?.authenticationMultifactorState, 'enabled')
        }

        it(`Should let a user set up Multifactor Authentication, and disable it again`, async function(t) {
            await createTestUsers(t, { 'user-update-api-mfa': { name: 'Test User Update API MFA' } })
            const user = await loginAs('user-update-api-mfa')
            const socket = await openSocket(user.session)
            t.after(() => closeSocket(socket))
            try {
                const setup = await patchUser(user.session, user.user.id, {
                    id: user.user.id,
                    authenticationMultifactorState: 'pending'
                })
                assert.equal(setup.status, 200, `Expected 200 but got ${setup.status}: ${JSON.stringify(setup.content)}`)
                assert.equal(setup.content.entity.authenticationMultifactorState, 'pending')
                assert.equal(typeof setup.content.multifactorSecret, 'string')

                // Enter the token an authenticator app would show.
                const token = await currentToken(setup.content.multifactorSecret)
                const verified = await verifyMultifactorSetup(user.session, token)
                assert.equal(verified.status, 200, `Expected 200 but got ${verified.status}: ${JSON.stringify(verified.content)}`)
                assert.ok(Array.isArray(verified.content.codes) && verified.content.codes.length > 0, `Expected recovery codes.`)
                assert.equal((await getSessionUser(user.session))?.authenticationMultifactorState, 'enabled')

                // Finishing the setup replaces the session, so the socket
                // opened with the old one closes, and the new one can open
                // another.
                await waitForClose(socket)
                await closeSocket(await openSocket(user.session))

                const disabled = await patchUser(user.session, user.user.id, {
                    id: user.user.id,
                    authenticationMultifactorState: 'disabled'
                })
                assert.equal(disabled.status, 200, `Expected 200 but got ${disabled.status}: ${JSON.stringify(disabled.content)}`)
                assert.equal(disabled.content.entity.authenticationMultifactorState, 'disabled')
                assert.equal((await getSessionUser(user.session))?.authenticationMultifactorState, 'disabled')
            } finally {
                await logout(user.session)
            }
        })

        it(`Should refuse to let a site admin disable another user's Multifactor Authentication`, async function() {
            const response = await patchUser(admin.session, target.id, {
                id: target.id,
                authenticationMultifactorState: 'disabled'
            })

            assert.equal(response.status, 403, `Expected 403 but got ${response.status}: ${JSON.stringify(response.content)}`)
            assert.equal(response.content?.error?.type, 'not-authorized')
            await assertTargetStillEnabled()
        })

        it(`Should refuse to let a site admin start setting up Multifactor Authentication for another user`, async function() {
            const response = await patchUser(admin.session, target.id, {
                id: target.id,
                authenticationMultifactorState: 'pending'
            })

            assert.equal(response.status, 403, `Expected 403 but got ${response.status}: ${JSON.stringify(response.content)}`)
            assert.equal(response.content?.error?.type, 'not-authorized')
            assert.equal(response.content?.multifactorSecret, undefined)
            await assertTargetStillEnabled()
        })

        // A password reset token only arrives by email, so this sends one
        // that isn't real. That still tests the rule as it stands: the server
        // refuses a Multifactor Authentication change from anyone who isn't
        // logged in before it looks at the token. If it ever checked the
        // token first, this would pass without proving anything, which is why
        // the case is only partly covered.
        it(`Should refuse a Multifactor Authentication change from a visitor with a password reset token`, async function() {
            const visitor = await initialize()

            const response = await patchUser(visitor, target.id, {
                id: target.id,
                token: 'not-a-real-reset-token',
                authenticationMultifactorState: 'disabled'
            })

            assert.equal(response.status, 403, `Expected 403 but got ${response.status}: ${JSON.stringify(response.content)}`)
            assert.equal(response.content?.error?.type, 'not-authorized')
            await assertTargetStillEnabled()
        })
    })
})
