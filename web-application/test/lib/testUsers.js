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

/******************************************************************************
 * The users the tests log in as, which each suite creates for itself, through
 * the web application's test-only POST /test/user, and deletes, through
 * DELETE /test/user/:id, when it's done with them.
 *
 *   createSuiteUsers(definitions)    In a suite's `before`: users its tests
 *                                    share, because none of them changes them.
 *   deleteSuiteUsers()               In its `after`.
 *   createTestUsers(t, definitions)  In a test: users of its own, because it
 *                                    changes them (deletes or bans them, or
 *                                    changes their profile, password, email,
 *                                    settings, ...). They're deleted when the
 *                                    test ends.
 *
 * Deleting a user deletes everything of theirs: their sessions,
 * relationships, notifications, posts, comments and memberships. It doesn't
 * delete the groups they made, so a suite deletes those itself.
 *
 * `definitions` has an entry for each user, by a key the suite makes up, which
 * only has to be unique within the suite. The tests ask for the user by it:
 * getFixture(key) (fixtures/index.js), loginAs(key) (authentication.js), and,
 * in the end-to-end tests, openAs(key) (test/e2e/lib/browser.js).
 *
 *     await createSuiteUsers({
 *         'user1': { name: 'Test User1' },
 *         'user-site-admin': { name: 'Test User Site Admin', siteRole: 'admin' }
 *     })
 *
 * An entry has a `name`. Unless it says otherwise, the user is an established
 * account: confirmed, with the site role 'user', the Terms of Service
 * accepted and the welcome notice closed. It has only web notifications (no
 * email, desktop or mobile), and 'info' and 'announcement' posts hidden from
 * its feed, so the feed starts empty. An entry says otherwise with:
 *
 *   status          'unconfirmed', 'invited' or 'banned'.
 *   siteRole        'moderator' or 'admin'.
 *   siteModeration  A moderation of its profile: { status, flaggedBy }, where
 *                   `status` is 'flagged', 'approved' or 'rejected', and
 *                   `flaggedBy` is the key of a user created before it.
 *   multifactor     'enabled': with a TOTP secret and ten recovery codes,
 *                   which the fixture has as multifactorSecret and
 *                   recoveryCodes.
 *   notices         The notices it has already seen: { termsOfService,
 *                   welcomeNotice }, each true or false. The API doesn't care,
 *                   but the client sends a user who hasn't accepted the Terms
 *                   of Service to do that before anything else, and shows the
 *                   welcome notice over whatever page they open until they
 *                   close it.
 *
 * The rest is made here, and marked with the run and the suite (suite.js), so
 * suites can run at the same time:
 *
 *   name       <name> <suite>
 *   username   test-<run>-<suite>-<key>
 *   email      communities-test-<run>-<suite>-<n>@mailinator.com, n counting
 *              the suite's users. The key stays out of the address because
 *              Mailinator hard-bounced communities-test-user-site-admin@.
 *   password   Random, and only ever in this process (none for an invited
 *              user).
 ******************************************************************************/

const crypto = require('node:crypto')

const { fetchEndpoint } = require('./fetchEndpoint')
const { initialize } = require('./authentication')
const { getFixture, getFixtures, addFixture, removeFixture } = require('./fixtures')
const { recordUsers } = require('./leftovers')
const { getRunId, getSuiteId } = require('./suite')
const { SECRET_VARIABLE, getTestSecret } = require('./testSecret')

// The header TestController expects the test secret in.
const SECRET_HEADER = 'X-Communities-Test-Secret'

const NOTICES_SEEN = { termsOfService: true, welcomeNotice: true }

// How many users this suite has created, which numbers their emails.
let created = 0

// The anonymous session the users are created and deleted with.
let session = null

/**
 * Make a request to one of the server's test endpoints, with the test secret.
 *
 * @param {string} method
 * @param {string} endpoint
 * @param {Object} [body]
 *
 * @returns {Promise<Object>} fetchEndpoint()'s `{ status, ok, content, raw }`.
 */
const fetchTestEndpoint = async function(method, endpoint, body) {
    if ( session === null ) {
        session = await initialize()
    }

    return await fetchEndpoint(method, endpoint, {
        session: session,
        headers: { [SECRET_HEADER]: getTestSecret() },
        body: body
    })
}

/**
 * Create a user, and add them to the suite's fixtures.
 *
 * @param {string} key
 * @param {Object} definition An entry, as described above.
 *
 * @returns {Promise<void>}
 */
const createUser = async function(key, definition) {
    if ( getFixtures().some((fixture) => fixture.key === key) ) {
        throw new Error(`This suite already has a fixture user '${key}': give this one another key.`)
    }

    // An invited user hasn't chosen a password yet.
    let password = undefined
    if ( definition.status !== 'invited' ) {
        password = crypto.randomBytes(24).toString('base64url')
    }

    let siteModeration = undefined
    if ( definition.siteModeration ) {
        siteModeration = {
            status: definition.siteModeration.status,
            flaggedBy: getFixture(definition.siteModeration.flaggedBy).id
        }
    }

    created += 1
    const mark = `${getRunId()}-${getSuiteId()}`

    // Fields left undefined aren't sent, so the server's defaults apply.
    const response = await fetchTestEndpoint('POST', '/test/user', {
        name: `${definition.name} ${getSuiteId()}`,
        username: `test-${mark}-${key}`,
        email: `communities-test-${mark}-${created}@mailinator.com`,
        password: password,
        status: definition.status,
        siteRole: definition.siteRole,
        multifactor: definition.multifactor,
        siteModeration: siteModeration,
        notices: definition.notices ?? NOTICES_SEEN
    })

    if ( response.status === 404 && response.content?.error?.type === 'no-resource' ) {
        throw new Error(`The server has no POST /test/user, so it can't create the tests' users. `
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
    addFixture({
        key: key,
        id: user.id,
        name: user.name,
        username: user.username,
        email: user.email,
        password: password,
        status: user.status,
        siteRole: user.siteRole,
        multifactor: definition.multifactor ?? 'disabled',
        // Only for multifactor: 'enabled'.
        multifactorSecret: response.content.multifactorSecret,
        recoveryCodes: response.content.recoveryCodes
    })
    recordUsers(getFixtures())
}

/**
 * Create each of the users `definitions` describes, in order.
 *
 * @param {Object} definitions
 *
 * @returns {Promise<void>}
 */
const createUsers = async function(definitions) {
    for (const [ key, definition ] of Object.entries(definitions)) {
        await createUser(key, definition)
    }
}

/**
 * Delete a user through the test endpoint. One who's already gone is fine:
 * the tests that delete accounts delete theirs.
 *
 * @param {string} id
 *
 * @returns {Promise<void>}
 */
const deleteUserById = async function(id) {
    const response = await fetchTestEndpoint('DELETE', `/test/user/${id}`)
    const alreadyDeleted = response.status === 404 && response.content?.error?.type === 'not-found'
    if ( ! response.ok && ! alreadyDeleted ) {
        throw new Error(`Couldn't delete the fixture User(${id}): ${response.status} ${JSON.stringify(response.content)}`)
    }
}

/**
 * Delete `users`, the last created first, and take them out of the suite's
 * fixtures. It tries them all before it throws for any it couldn't delete.
 *
 * @param {Object[]} users As getFixture() returns them.
 *
 * @returns {Promise<void>}
 */
const deleteUsers = async function(users) {
    const failures = []
    for (const { key, id } of [ ...users ].reverse()) {
        try {
            await deleteUserById(id)
            removeFixture(key)
        } catch (error) {
            failures.push(`${key}: ${error.message}`)
        }
    }
    recordUsers(getFixtures())

    if ( failures.length > 0 ) {
        throw new Error(`Couldn't delete ${failures.length} fixture users:\n  ${failures.join('\n  ')}`)
    }
}

/**
 * Create users for the whole suite, in its `before`: for tests that don't
 * change the users themselves. Delete them in its `after`, with
 * deleteSuiteUsers().
 *
 * @param {Object} definitions
 *
 * @returns {Promise<void>}
 */
const createSuiteUsers = async function(definitions) {
    await createUsers(definitions)
}

/**
 * Delete the suite's users, in its `after`, with everything they made but
 * their groups. It's safe to call when `before` failed part way through.
 *
 * @returns {Promise<void>}
 */
const deleteSuiteUsers = async function() {
    await deleteUsers(getFixtures())
}

/**
 * Create users for one test, which changes them, and delete them when it
 * ends, passed or failed. (That's after the suite's `afterEach`, so the
 * end-to-end tests' windows have closed by then.)
 *
 * @param {TestContext} t The test's context, which it's given.
 * @param {Object} definitions
 *
 * @returns {Promise<void>}
 */
const createTestUsers = async function(t, definitions) {
    t.after(async function() {
        const users = getFixtures().filter((fixture) => fixture.key in definitions)
        await deleteUsers(users)
    })
    await createUsers(definitions)
}

module.exports = {
    createSuiteUsers: createSuiteUsers,
    deleteSuiteUsers: deleteSuiteUsers,
    createTestUsers: createTestUsers,
    deleteUserById: deleteUserById
}
