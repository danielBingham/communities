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

/******************************************************************************
 * The limits on guessing passwords and codes, when the guesses are all made at
 * once, and the limit on an address's failed logins.
 ******************************************************************************/

const { describe, it } = require('node:test')
const assert = require('node:assert/strict')

const { initialize, loginAs, logout } = require('../../../lib/authentication')
const { createTestUsers } = require('../../../lib/testUsers')
const { getFixture } = require('../../../lib/fixtures')
const { fetchEndpoint } = require('../../../lib/fetchEndpoint')
const { verifyMultifactorLogIn, wrongToken, currentToken } = require('../../../lib/multifactor')
const { uniqueEmail, uniquePassword } = require('../../../lib/users')
const { createVisitor, logInAsVisitor } = require('../../../lib/visitors')

// How many wrong passwords an account can have before it's locked...
const ACCOUNT_LIMIT = 10

// ...how many wrong codes, in 30 seconds...
const CODE_LIMIT = 10

// ...and how many failed logins an address can have in a minute.
const ADDRESS_LIMIT = 15

/**
 * Do something `count` times at once.
 *
 * @param {number} count
 * @param {Function} run    Returns a promise.
 *
 * @returns {Promise<Array>} What each came to.
 */
const atOnce = async function(count, run) {
    return await Promise.all(Array.from({ length: count }, run))
}

const countStatus = (responses, status) => responses.filter((response) => response.status === status).length

describe('Limits on logging in', function() {

    it('Should only check so many passwords for an account, however many are tried at once', async function(t) {
        await createTestUsers(t, { 'user-lockout': { name: 'Test User Lockout' } })
        const fixture = getFixture('user-lockout')
        const session = await initialize()
        const logIn = (password) => fetchEndpoint('POST', '/authentication', { session: session, body: { email: fixture.email, password: password } })

        const responses = await atOnce(100, () => logIn(uniquePassword()))
        assert.equal(countStatus(responses, 403), ACCOUNT_LIMIT)
        assert.equal(countStatus(responses, 429), 100 - ACCOUNT_LIMIT)

        const correct = await logIn(fixture.password)
        assert.equal(correct.status, 429)
        assert.equal(correct.content?.error?.type, 'authentication-timeout')
    })

    it('Should only check so many codes for an account, however many are tried at once', async function(t) {
        await createTestUsers(t, { 'user-code-limit': { name: 'Test User Code Limit', multifactor: 'enabled' } })
        const fixture = getFixture('user-code-limit')
        const { session } = await loginAs(fixture.key)
        const wrong = await wrongToken(fixture.multifactorSecret)

        const responses = await atOnce(50, () => verifyMultifactorLogIn(session, { token: wrong }))
        assert.equal(countStatus(responses, 404), CODE_LIMIT)
        assert.equal(countStatus(responses, 429), 50 - CODE_LIMIT)

        const correct = await verifyMultifactorLogIn(session, { token: await currentToken(fixture.multifactorSecret) })
        assert.equal(correct.status, 429)
        assert.equal(correct.content?.error?.type, 'too-many-attempts')
        assert.match(correct.content?.error?.message, /wait 30 seconds/)
        await logout(session)
    })

    it(`Should refuse every login from an address with too many failures, for a minute`, async function(t) {
        // Nobody at this address can log in for the next minute, except the
        // tests. When it's run again within the minute, fewer are checked.
        await createTestUsers(t, { 'user-address-limit': { name: 'Test User Address Limit' } })
        const visitor = await createVisitor()

        const responses = await atOnce(ADDRESS_LIMIT + 10, () => logInAsVisitor(visitor, { email: uniqueEmail('no-account'), password: uniquePassword() }))
        assert.ok(countStatus(responses, 403) <= ADDRESS_LIMIT, `${countStatus(responses, 403)} were checked.`)
        assert.ok(countStatus(responses, 429) >= 10)

        const correct = await logInAsVisitor(visitor, getFixture('user-address-limit'))
        assert.equal(correct.status, 429)
        assert.equal(correct.content?.error?.type, 'too-many-failed-logins')
        assert.match(correct.content?.error?.message, /wait one minute/)
    })
})
