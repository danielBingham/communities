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
 * The rate limits (server/middleware/rateLimit.js), through the proxy in front
 * of the server: webpack's dev server locally, the load balancer on staging.
 *
 * They use routes that only site admins can, and each test has one of its own,
 * since each route has its own limit. They still pass when they're run again
 * within the minute, when some of their requests are refused.
 ******************************************************************************/

const { describe, it, before, after } = require('node:test')
const assert = require('node:assert/strict')

const { createSuiteUsers, deleteSuiteUsers } = require('../../../lib/testUsers')
const { getFixture } = require('../../../lib/fixtures')
const { fetchAsVisitor, createVisitor, createLoggedInVisitor } = require('../../../lib/visitors')

// What each of the routes allows in a minute (server/router.js): a person who's
// logged in, and everyone at an address who isn't.
const LIMIT = 30
const ADDRESS_LIMIT = 300

describe('Rate limits', function() {

    before(async function() {
        await createSuiteUsers({
            'user1': { name: 'Test User1' },
            'user2': { name: 'Test User2' }
        })
    })

    after(async function() {
        await deleteSuiteUsers()
    })

    /**
     * Make `count` requests, `together` at a time.
     *
     * @param {number} count
     * @param {number} together
     * @param {Function} makeRequest    Takes the request's number, from 1, and
     * returns a promise of its `{ status }`.
     *
     * @returns {Promise<number>} How many the limit let through, for the route
     * itself to refuse.
     */
    const countAllowed = async function(count, together, makeRequest) {
        const statuses = []
        for (let first = 1; first <= count; first += together) {
            const numbers = Array.from({ length: Math.min(together, count - first + 1) }, (_, index) => first + index)
            const responses = await Promise.all(numbers.map(makeRequest))
            statuses.push(...responses.map((response) => response.status))
        }

        const limited = statuses.filter((status) => status === 429).length
        const allowed = statuses.filter((status) => status === 401 || status === 404 || status === 403).length
        assert.equal(limited + allowed, count, `Unexpected statuses: ${statuses.join(', ')}`)
        return allowed
    }

    it('Should count people who share an address separately', async function() {
        // More than the limit at once, so that they count each other.
        for (const key of [ 'user1', 'user2' ]) {
            const visitor = await createLoggedInVisitor(getFixture(key))
            const allowed = await countAllowed(LIMIT + 10, LIMIT + 10, () => fetchAsVisitor(visitor, 'DELETE', '/feature/rate-limits'))
            assert.equal(allowed, LIMIT)
        }
    })

    it(`Should allow an address more for people who aren't logged in`, async function() {
        const visitor = await createVisitor()
        const allowed = await countAllowed(LIMIT + 10, LIMIT + 10, () => fetchAsVisitor(visitor, 'PATCH', '/news/rate-limits'))
        assert.equal(allowed, LIMIT + 10)
    })

    it('Should count requests by the address they came from, not one they give', async function() {
        const visitor = await createVisitor()
        const allowed = await countAllowed(ADDRESS_LIMIT + 20, 20, (number) => fetchAsVisitor(visitor, 'PATCH', '/feature/rate-limits', {
            forwardedFor: [ `192.0.2.${number % 250}` ]
        }))
        assert.ok(allowed <= ADDRESS_LIMIT, `${allowed} requests got through a limit of ${ADDRESS_LIMIT}.`)
    })

    it('Should count requests by the address they came from when they give more than one', async function() {
        const visitor = await createVisitor()
        const allowed = await countAllowed(ADDRESS_LIMIT + 20, 20, (number) => fetchAsVisitor(visitor, 'POST', '/features', {
            forwardedFor: [ `192.0.2.${number % 250}`, `198.51.100.${number % 250}` ]
        }))
        assert.ok(allowed <= ADDRESS_LIMIT, `${allowed} requests got through a limit of ${ADDRESS_LIMIT}.`)
    })
})
