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
 * Requests made the way an ordinary visitor's browser makes them, for testing
 * the limits that don't count the tests' own requests (see isTest() in
 * server/testBrowser.js).
 *
 * A visitor is `{ headers }`: the headers to send with each of their requests,
 * which hold their session, in a cookie.
 *
 * These limits are by address, and the tests share one with whoever is running
 * them. So use routes that refuse the request without doing anything, and that
 * nobody will miss for the next minute.
 ******************************************************************************/

const https = require('node:https')

const { refuseProduction } = require('./production')
const { API_ROOT } = require('./fetchEndpoint')
const { getTestSecret } = require('./testSecret')

const { COOKIE_NAME, createTestBrowserToken } = require('../../server/testBrowser')

/**
 * Make a request as `visitor`. It's made with `https`, because `fetch()` can't
 * send the same header twice.
 *
 * @param {Object} visitor
 * @param {string} method
 * @param {string} endpoint
 * @param {Object} [options]
 * @param {Object} [options.body]
 * @param {string[]} [options.forwardedFor] The X-Forwarded-For headers to send.
 *
 * @returns {Promise<Object>} `{ status, content }`
 */
const fetchAsVisitor = async function(visitor, method, endpoint, { body, forwardedFor } = {}) {
    refuseProduction(API_ROOT, 'API_ROOT')

    const headers = { 'Accept': 'application/json', 'X-Communities-Platform': 'web', ...visitor.headers }
    const payload = body === undefined ? undefined : JSON.stringify(body)
    if ( payload !== undefined ) {
        headers['Content-Type'] = 'application/json'
        headers['Content-Length'] = Buffer.byteLength(payload)
    }
    if ( forwardedFor !== undefined ) {
        headers['X-Forwarded-For'] = forwardedFor
    }

    const { response, text } = await new Promise(function(resolve, reject) {
        const request = https.request(new URL(`.${endpoint}`, API_ROOT), { method: method, headers: headers }, function(response) {
            const chunks = []
            response.on('data', (chunk) => chunks.push(chunk))
            response.on('end', () => resolve({ response: response, text: Buffer.concat(chunks).toString() }))
            response.on('error', reject)
        })
        request.on('error', reject)
        request.end(payload)
    })

    // Logging in gives them a new session.
    if ( response.headers['set-cookie'] ) {
        visitor.headers['Cookie'] = response.headers['set-cookie'].map((cookie) => cookie.split(';')[0]).join('; ')
    }

    return { status: response.statusCode, content: text === '' ? null : JSON.parse(text) }
}

/**
 * Start a session, as the client does when it loads.
 *
 * @returns {Promise<Object>} The visitor, who isn't logged in.
 */
const createVisitor = async function() {
    const visitor = { headers: {} }
    const { status, content } = await fetchAsVisitor(visitor, 'GET', '/system/initialization')
    if ( status !== 200 ) {
        throw new Error(`Couldn't start a visitor's session: ${status} ${JSON.stringify(content)}`)
    }
    visitor.headers['X-Communities-CSRF-Token'] = content.csrf
    return visitor
}

/**
 * Log `visitor` in, or try to.
 *
 * @param {Object} visitor
 * @param {Object} credentials
 * @param {string} credentials.email
 * @param {string} credentials.password
 *
 * @returns {Promise<Object>} `{ status, content }`
 */
const logInAsVisitor = async function(visitor, { email, password }) {
    return await fetchAsVisitor(visitor, 'POST', '/authentication', { body: { email: email, password: password } })
}

/**
 * Start a session and log it in, for a test that isn't about logging in. It
 * logs in as the tests' browsers do, and not as a visitor, in case a test that
 * is about logging in has used up the address's failed logins.
 *
 * @param {Object} fixture  As getFixture() returns it.
 *
 * @returns {Promise<Object>} The visitor.
 */
const createLoggedInVisitor = async function(fixture) {
    const visitor = await createVisitor()
    const sessionCookie = visitor.headers['Cookie']
    visitor.headers['Cookie'] = `${sessionCookie}; ${COOKIE_NAME}=${createTestBrowserToken(getTestSecret())}`

    // The cookie with their new session replaces both of these.
    const { status, content } = await logInAsVisitor(visitor, fixture)
    if ( status !== 200 ) {
        throw new Error(`Couldn't log in as '${fixture.key}': ${status} ${JSON.stringify(content)}`)
    }
    return visitor
}

module.exports = {
    fetchAsVisitor: fetchAsVisitor,
    createVisitor: createVisitor,
    logInAsVisitor: logInAsVisitor,
    createLoggedInVisitor: createLoggedInVisitor
}
