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
 * Staying under the server's rate limits, where the tests come close to one.
 *
 * The server limits how many requests an IP address can make to each endpoint
 * in a minute (server/middleware/rateLimit.js), and the browser's requests
 * count. Entering a Multifactor Authentication code or a recovery code is a
 * PATCH /authentication, which has one of the lowest limits, and the
 * Authentication tests enter enough of them to reach it. The page says the
 * same thing for it as for the account's own limit on wrong codes, which some
 * of those tests are about.
 *
 * newContext() in ./browser.js records each window's requests with
 * recordVerifications(). A test that enters codes calls
 * waitForVerificationRoom() first.
 ******************************************************************************/

// The period the server counts requests over.
const PERIOD = 60 * 1000

// The limit on PATCH /authentication in server/router.js, in requests a
// minute.
const VERIFICATION_LIMIT = 15

// When this test file's windows sent each PATCH /authentication, oldest
// first.
const verifications = []

/**
 * Record when `context` sends each PATCH /authentication.
 *
 * @param {BrowserContext} context
 *
 * @returns {void}
 */
const recordVerifications = function(context) {
    context.on('request', (request) => {
        if ( request.method() === 'PATCH' && new URL(request.url()).pathname.endsWith('/authentication') ) {
            verifications.push(Date.now())
        }
    })
}

/**
 * Wait until this test file can send `count` more PATCH /authentication
 * requests without reaching the server's limit. Usually that's now.
 *
 * Call it before getting a code from currentToken(): the code could be out of
 * date after the wait.
 *
 * @param {number} count How many codes and recovery codes the test enters.
 *
 * @returns {Promise<void>}
 */
const waitForVerificationRoom = async function(count) {
    if ( count > VERIFICATION_LIMIT ) {
        throw new Error(`The server only takes ${VERIFICATION_LIMIT} PATCH /authentication requests a minute, so ${count} can't fit.`)
    }

    // The most recent requests can stay in the period, as many as leave room
    // for `count`. The one before them has to be out of it.
    const canStay = VERIFICATION_LIMIT - count
    const lastToExpire = verifications[verifications.length - canStay - 1]
    if ( lastToExpire === undefined ) {
        return
    }

    // A second over, for the time the request took to reach the server.
    const wait = lastToExpire + PERIOD + 1000 - Date.now()
    if ( wait > 0 ) {
        await new Promise((resolve) => setTimeout(resolve, wait))
    }
}

module.exports = {
    recordVerifications: recordVerifications,
    waitForVerificationRoom: waitForVerificationRoom
}
