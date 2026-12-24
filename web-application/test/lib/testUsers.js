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
 * Creating and deleting the users the tests log in as, through the web
 * application's test-only POST /test/user and DELETE /test/user/:id (see
 * TestController).
 *
 * setup.js uses these for the fixtures every file in a run shares, and
 * suiteUsers.js for the ones a suite makes for itself.
 *
 * Those endpoints need the server's test secret (its configuration's
 * test.secret). It comes from COMMUNITIES_TEST_SECRET, or, for a server on
 * this machine, from the same .env the server reads.
 ******************************************************************************/

const crypto = require('node:crypto')
const fs = require('node:fs')
const path = require('node:path')

const dotenv = require('dotenv')

const { API_ROOT, fetchEndpoint } = require('./fetchEndpoint')
const { initialize } = require('./authentication')

// Where the test secret comes from, and the header TestController expects it
// in.
const SECRET_VARIABLE = 'COMMUNITIES_TEST_SECRET'
const SECRET_HEADER = 'X-Communities-Test-Secret'

// The .env files a local server reads, in its order (server/config/index.js):
// web-application's, then the repository root's.
const ENV_FILES = [
    path.join(__dirname, '..', '..', '.env'),
    path.join(__dirname, '..', '..', '..', '.env')
]

const LOCAL_HOSTS = [ 'localhost', '127.0.0.1', '[::1]' ]

/**
 * The server's test secret: COMMUNITIES_TEST_SECRET, or, when the server is on
 * this machine, the value in its .env. A local .env is never sent to another
 * server.
 *
 * @returns {string}
 */
const readTestSecret = function() {
    if ( process.env[SECRET_VARIABLE] ) {
        return process.env[SECRET_VARIABLE]
    }

    if ( LOCAL_HOSTS.includes(new URL(API_ROOT).hostname) ) {
        for (const file of ENV_FILES) {
            if ( fs.existsSync(file) ) {
                const secret = dotenv.parse(fs.readFileSync(file))[SECRET_VARIABLE]
                if ( secret ) {
                    return secret
                }
            }
        }
    }

    throw new Error(`The tests need the server's test secret in ${SECRET_VARIABLE}. `
        + `Locally, set it in your .env (see .env.local.example). For staging, read it from `
        + `Parameter Store:\n\n  ${SECRET_VARIABLE}="$(aws ssm get-parameter --region us-east-1 --name /staging/test/secret `
        + `--with-decryption --query Parameter.Value --output text)" npm run test:integration:staging\n\n`
        + `(or npm run test:e2e:staging)\n`)
}

/**
 * Get what the test endpoints need: an anonymous session, and the header that
 * carries the test secret. Throws if there's no secret to send.
 *
 * @returns {Promise<Object>} `{ session, headers }`, for createTestUser() and
 * deleteTestUser().
 */
const connectToTestEndpoints = async function() {
    const headers = { [SECRET_HEADER]: readTestSecret() }
    const session = await initialize()
    return { session: session, headers: headers }
}

/**
 * Create a user, with a random password, and return it as the tests use it.
 * Throws if the server refuses.
 *
 * @param {Object} connection From connectToTestEndpoints().
 * @param {string} key What the tests call the user.
 * @param {Object} account The account to create, as POST /test/user takes
 * it, without a password: `name`, `username` and `email`, and optionally
 * `status`, `siteRole`, `multifactor`, `siteModeration` and `notices`. What's
 * left undefined gets the server's default.
 *
 * @returns {Promise<Object>} The fixture, as fixtures/index.js describes it.
 */
const createTestUser = async function(connection, key, account) {
    // An invited user hasn't chosen a password yet.
    const password = account.status === 'invited'
        ? undefined
        : crypto.randomBytes(24).toString('base64url')

    // Fields left undefined aren't sent, so the server's defaults apply.
    const response = await fetchEndpoint('POST', '/test/user', {
        session: connection.session,
        headers: connection.headers,
        body: { ...account, password: password }
    })

    if ( response.status === 404 && response.content?.error?.type === 'no-resource' ) {
        throw new Error(`The server has no POST /test/user, so it can't create the fixture users. `
            + `It only has it in local development and on staging, with a test.secret configured.`)
    }
    if ( response.status === 403 ) {
        throw new Error(`The server refused to create the fixture user '${key}': check that `
            + `${SECRET_VARIABLE} is the server's test.secret. `
            + `${response.status} ${JSON.stringify(response.content)}`)
    }
    if ( response.status !== 201 ) {
        throw new Error(`Couldn't create the fixture user '${key}': `
            + `${response.status} ${JSON.stringify(response.content)}`)
    }

    const user = response.content.entity

    return {
        key: key,
        id: user.id,
        name: user.name,
        username: user.username,
        email: user.email,
        password: password,
        status: user.status,
        siteRole: user.siteRole,
        multifactor: account.multifactor ?? 'disabled',
        // Only for multifactor: 'enabled'.
        multifactorSecret: response.content.multifactorSecret,
        recoveryCodes: response.content.recoveryCodes
    }
}

/**
 * Delete a user createTestUser() created, and everything they made. Returns
 * the raw response, without throwing, since a user who's already gone (a 404)
 * may be fine.
 *
 * @param {Object} connection From connectToTestEndpoints().
 * @param {string} userId
 *
 * @returns {Promise<Object>} fetchEndpoint()'s `{ status, ok, content, raw }`.
 */
const deleteTestUser = async function(connection, userId) {
    return await fetchEndpoint('DELETE', `/test/user/${encodeURIComponent(userId)}`, {
        session: connection.session,
        headers: connection.headers
    })
}

module.exports = {
    connectToTestEndpoints: connectToTestEndpoints,
    createTestUser: createTestUser,
    deleteTestUser: deleteTestUser
}
