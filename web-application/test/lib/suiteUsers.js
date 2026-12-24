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
 * Users of a suite's own.
 *
 * The fixtures in fixtures/users.js are shared by every file in a run, so a
 * suite that befriends, blocks or posts as them can't run at the same time as
 * another that does. A suite that makes its own users here shares nothing
 * with the others, and can run in parallel with any of them:
 *
 *     before(async function() {
 *         users = await createSuiteUsers({
 *             author: {},
 *             siteModerator: { siteRole: 'moderator' }
 *         })
 *     })
 *
 *     after(async function() {
 *         await deleteSuiteUsers(users)
 *     })
 *
 * They start with no relationships, posts or notifications, so there's no
 * state to clear first, and deleting them deletes everything they made except
 * groups, which the suite deletes itself.
 *
 * If a run is killed before a suite's after(), its users are left behind.
 * They're as harmless and as easy to spot as the fixtures (see setup.js):
 * their emails start with communities-test-<run>-suite-.
 ******************************************************************************/

const crypto = require('node:crypto')

const { loginAsFixture } = require('./authentication')
const { getFixture } = require('./fixtures')
const { connectToTestEndpoints, createTestUser, deleteTestUser } = require('./testUsers')

/**
 * Create users for one suite, and log them in.
 *
 * @param {Object} definitions The users, by the role each plays in the suite
 * (`author`, `stranger`). Each is what differs from an ordinary, confirmed
 * user, as in fixtures/users.js: any of `status`, `siteRole`, `multifactor`
 * and `notices`. Not for users who can't log in ('invited' or 'banned').
 *
 * @returns {Promise<Object>} The users by role, each as loginAs() returns
 * them: `{ session, user, fixture }`.
 */
const createSuiteUsers = async function(definitions) {
    const connection = await connectToTestEndpoints()
    const users = {}

    // The run's id, as in its fixtures' emails, so these are as easy to find.
    const run = /^communities-test-([a-z0-9]+)-/.exec(getFixture('user1').email)[1]

    try {
        for (const role of Object.keys(definitions)) {
            const definition = definitions[role]
            const unique = crypto.randomBytes(8).toString('hex')

            const fixture = await createTestUser(connection, role, {
                name: `Test ${role}`,
                username: `test-${run}-${unique}`,
                email: `communities-test-${run}-suite-${unique}@mailinator.com`,
                status: definition.status,
                siteRole: definition.siteRole,
                multifactor: definition.multifactor,
                notices: definition.notices
            })

            // Kept before logging in, so it's deleted if that fails.
            users[role] = { session: null, user: null, fixture: fixture }
            users[role] = await loginAsFixture(fixture)
        }
    } catch (error) {
        // The suite's before() is about to fail, so it never gets these to
        // delete.
        await deleteSuiteUsers(users)
        throw error
    }

    return users
}

/**
 * Delete a suite's users, their sessions, and everything they made but their
 * groups: delete those first. Does nothing if createSuiteUsers() failed.
 *
 * @param {Object|null} users From createSuiteUsers().
 *
 * @returns {Promise<void>}
 */
const deleteSuiteUsers = async function(users) {
    if ( users === null ) {
        return
    }

    const connection = await connectToTestEndpoints()
    const failures = []

    for (const role of Object.keys(users)) {
        const userId = users[role].fixture.id
        const response = await deleteTestUser(connection, userId)

        // A 404 means the suite already deleted them.
        if ( ! response.ok && response.status !== 404 ) {
            failures.push(`${role}, User(${userId}): ${response.status} ${JSON.stringify(response.content)}`)
        }
    }

    if ( failures.length > 0 ) {
        throw new Error(`Couldn't delete these users of the suite's:\n  ${failures.join('\n  ')}`)
    }
}

module.exports = {
    createSuiteUsers: createSuiteUsers,
    deleteSuiteUsers: deleteSuiteUsers
}
