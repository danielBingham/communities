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

const { initialize, logout, loginAs } = require('../../../lib/authentication')
const { createSuiteUsers, deleteSuiteUsers, createTestUsers } = require('../../../lib/testUsers')
const { getFixture } = require('../../../lib/fixtures')
const { requestPasswordReset, requestEmailConfirmation } = require('../../../lib/tokens')
const { uniqueEmail } = require('../../../lib/users')

// The users these tests log in as, or act on.
before(async function() {
    await createSuiteUsers({
        'user1': { name: 'Test User1' },
        'user2': { name: 'Test User2' },
        'user-unconfirmed': { name: 'Test User Unconfirmed', status: 'unconfirmed' }
    })
})

after(async function() {
    await deleteSuiteUsers()
})

// POST /tokens with type 'reset-password' emails a password reset link to an
// address, if it has an account. Anyone who isn't logged in may ask, and the
// answer is the same whether or not the address has an account, so it doesn't
// reveal which addresses do.
//
// With type 'email-confirmation' it emails a new link for confirming an email.
// Only so many of either can be sent to an address.
//
// The reset links themselves only arrive by email, so using one is left to
// the manual tests.
describe('POST /tokens', function() {

    describe('Password resets', function() {

        /**
         * Check the server accepted a reset request, with its usual empty
         * answer.
         *
         * @param {Object} response The fetchEndpoint() result.
         */
        const assertAccepted = function(response) {
            assert.equal(response.status, 200, `Expected 200 but got ${response.status}: ${JSON.stringify(response.content)}`)
            assert.equal(response.content, null)
        }

        it(`Should accept a password reset request from a visitor`, async function() {
            const visitor = await initialize()

            const response = await requestPasswordReset(visitor, getFixture('user1').email)

            assertAccepted(response)
        })

        it(`Should refuse a password reset request from a logged-in user`, async function() {
            const user = await loginAs('user2')
            try {
                // The answer's the same whoever's email it is, if anyone's.
                for (const email of [ user.fixture.email, getFixture('user1').email, uniqueEmail('no-account') ]) {
                    const response = await requestPasswordReset(user.session, email)
                    assert.equal(response.status, 400, `Expected 400 but got ${response.status}: ${JSON.stringify(response.content)}`)
                    assert.equal(response.content?.error?.type, 'logged-in')
                }
            } finally {
                await logout(user.session)
            }
        })

        it(`Should give the same answer for an email address with no account`, async function() {
            const visitor = await initialize()

            const response = await requestPasswordReset(visitor, uniqueEmail('no-account'))

            assertAccepted(response)
        })
    })

    describe('Email confirmations', function() {

        it(`Should accept a logged-in user's request for themselves, and refuse one for anyone else`, async function() {
            const user = await loginAs('user-unconfirmed')
            try {
                const own = await requestEmailConfirmation(user.session, user.fixture.email)
                assert.equal(own.status, 200, `Expected 200 but got ${own.status}: ${JSON.stringify(own.content)}`)

                const other = await requestEmailConfirmation(user.session, getFixture('user1').email)
                assert.equal(other.status, 403)
                assert.equal(other.content?.error?.type, 'not-authorized')
            } finally {
                await logout(user.session)
            }
        })
    })

    describe('The limit on emails to an address', function() {

        // How many can be sent to an address in 15 minutes.
        const LIMIT = 10

        it(`Should refuse any more, whether or not the address has an account`, async function(t) {
            await createTestUsers(t, { 'user-reset-limit': { name: 'Test User Reset Limit' } })
            const visitor = await initialize()

            const refusals = []
            for (const email of [ getFixture('user-reset-limit').email, uniqueEmail('no-account') ]) {
                const responses = await Promise.all(Array.from({ length: LIMIT + 5 }, () => requestPasswordReset(visitor, email)))
                assert.equal(responses.filter((response) => response.status === 200).length, LIMIT)

                // Confirmations count towards it too.
                const refused = await requestEmailConfirmation(visitor, email)
                assert.equal(refused.status, 429)
                refusals.push(refused.content?.error)
            }

            assert.equal(refusals[0]?.type, 'too-many-emails')
            assert.deepEqual(refusals[0], refusals[1], `Expected the same answer with an account as without.`)
        })
    })
})
