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
 * How the server knows the end-to-end tests' browsers, so that their requests
 * don't count against the rate limits (middleware/rateLimit.js).
 *
 * The limits are for each IP address, and the tests' suites run at the same
 * time, all from one address. Between them they log in, register and comment
 * more often than the limits let any one person, and then one suite's
 * requests would have another's refused. The integration tests' requests
 * already don't count, by their platform header, but a browser's have to
 * have the web platform's.
 *
 * So each of the tests' windows has a cookie with a token made from the
 * configuration's `test.secret`. It isn't the secret itself: that can create
 * site admins (see controllers/TestController.js), and the traces the tests
 * record, which people share, have every request's cookies in them. All the
 * token does is skip the rate limits, in development and on staging.
 *
 * The end-to-end tests use this module too (test/e2e/lib/browser.js), so both
 * make the token the same way.
 ******************************************************************************/

const crypto = require('node:crypto')

const COOKIE_NAME = 'communities.test-browser'

/**
 * Make the token the tests' browsers carry.
 *
 * @param {string} secret The configuration's `test.secret`.
 *
 * @returns {string}
 */
const createTestBrowserToken = function(secret) {
    return crypto.createHmac('sha256', secret).update(COOKIE_NAME).digest('hex')
}

/**
 * Whether `request` is from one of the end-to-end tests' browsers. Never,
 * when the configuration has no `test.secret`, as in production.
 *
 * @param {Core} core
 * @param {Request} request
 *
 * @returns {boolean}
 */
const isTestBrowser = function(core, request) {
    const secret = core.config.test?.secret
    if ( ! secret ) {
        return false
    }

    const cookies = (request.get('Cookie') ?? '').split('; ')
    return cookies.includes(`${COOKIE_NAME}=${createTestBrowserToken(secret)}`)
}

/**
 * Whether `request` is from the integration or end-to-end tests: from their API
 * helpers, or one of their browsers. Only ever in development or on staging.
 *
 * The limits that many people could share, because they're by address, don't
 * count the tests' requests.
 *
 * @param {Core} core
 * @param {Request} request
 *
 * @returns {boolean}
 */
const isTest = function(core, request) {
    if ( process.env.NODE_ENV !== 'development' && process.env.NODE_ENV !== 'staging' ) {
        return false
    }

    return request.session?.platform === 'test' || isTestBrowser(core, request)
}

module.exports = {
    COOKIE_NAME: COOKIE_NAME,
    createTestBrowserToken: createTestBrowserToken,
    isTestBrowser: isTestBrowser,
    isTest: isTest
}
