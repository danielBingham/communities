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
const { createSuiteUsers, deleteSuiteUsers } = require('../../../lib/testUsers')
const { getFixture } = require('../../../lib/fixtures')
const { requestPasswordReset } = require('../../../lib/tokens')
const { uniqueEmail } = require('../../../lib/users')

// The users these tests log in as, or act on.
before(async function() {
    await createSuiteUsers({
        'user1': { name: 'Test User1' },
        'user2': { name: 'Test User2' }
    })
})

after(async function() {
    await deleteSuiteUsers()
})

// POST /tokens with type 'reset-password' emails a password reset link to an
// address, if it has an account. Anyone may ask, and the answer is the same
// whether or not the address has an account, so it doesn't reveal which
// addresses do.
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

        it(`Should accept a password reset request from a logged-in user`, async function() {
            const user = await loginAs('user2')
            try {
                const response = await requestPasswordReset(user.session, user.fixture.email)

                assertAccepted(response)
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
})
