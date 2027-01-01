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
 * The tests' own requests don't count, so these are made as an ordinary
 * visitor's. They go to routes only site admins can use, so that they're
 * refused without doing anything, and so that nobody testing from the same
 * address is kept out of anything they need for the next minute. Each test has
 * a route of its own, since each route has its own limit.
 *
 * They still pass when they're run again within the minute, when all of their
 * requests are refused.
 ******************************************************************************/

const { describe, it, before } = require('node:test')
const assert = require('node:assert/strict')
const https = require('node:https')

const { API_ROOT, fetchEndpoint } = require('../../../lib/fetchEndpoint')

// What each of the routes allows in a minute (server/router.js), and how many
// requests the tests make.
const LIMIT = 30
const REQUESTS = 40

describe('Rate limits', function() {

    let headers = null

    before(async function() {
        // An ordinary visitor's session is in a cookie.
        const response = await fetchEndpoint('GET', '/system/initialization', {
            headers: { 'X-Communities-Platform': 'web' }
        })
        assert.equal(response.status, 200)

        headers = {
            'X-Communities-Platform': 'web',
            'X-Communities-CSRF-Token': response.content.csrf,
            'Cookie': response.raw.headers.getSetCookie().map((cookie) => cookie.split(';')[0]).join('; ')
        }
    })

    /**
     * Make a request as the visitor. It's made with `https`, because `fetch()`
     * can't send the same header twice.
     *
     * @param {string} method
     * @param {string} endpoint
     * @param {string[]} [forwardedFor] The X-Forwarded-For headers to send.
     *
     * @returns {Promise<number>} The response's status.
     */
    const getStatus = function(method, endpoint, forwardedFor = []) {
        return new Promise(function(resolve, reject) {
            const url = new URL(`.${endpoint}`, API_ROOT)
            const request = https.request(url, {
                method: method,
                headers: { ...headers, 'X-Forwarded-For': forwardedFor }
            }, function(response) {
                response.resume()
                response.on('end', () => resolve(response.statusCode))
            })
            request.on('error', reject)
            request.end()
        })
    }

    /**
     * Check that no more requests than the limit got through, to be refused by
     * the route itself, and that the rest were refused for being over it.
     *
     * @param {number[]} statuses The responses' statuses.
     *
     * @returns {void}
     */
    const assertLimited = function(statuses) {
        const limited = statuses.filter((status) => status === 429)
        const allowed = statuses.filter((status) => status === 401 || status === 404)

        assert.equal(limited.length + allowed.length, REQUESTS, `Unexpected statuses: ${statuses.join(', ')}`)
        assert.ok(allowed.length <= LIMIT, `${allowed.length} requests got through a limit of ${LIMIT}.`)
    }

    it('Should count requests made at the same time', async function() {
        assertLimited(await Promise.all(
            Array.from({ length: REQUESTS }, () => getStatus('DELETE', '/feature/rate-limits'))
        ))
    })

    it('Should count requests by the address they came from, not one they give', async function() {
        const statuses = []
        for (let count = 1; count <= REQUESTS; count++) {
            statuses.push(await getStatus('PATCH', '/feature/rate-limits', [ `192.0.2.${count}` ]))
        }
        assertLimited(statuses)
    })

    it('Should count requests by the address they came from when they give more than one', async function() {
        const statuses = []
        for (let count = 1; count <= REQUESTS; count++) {
            statuses.push(await getStatus('POST', '/features', [ `192.0.2.${count}`, `198.51.100.${count}` ]))
        }
        assertLimited(statuses)
    })
})
