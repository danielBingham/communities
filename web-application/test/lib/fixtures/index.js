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
 * The fixture users this suite has now, by the key it gave each one.
 *
 * ../testUsers.js creates them, for the whole suite or for one test, and adds
 * them here; and takes them out again when it deletes them. Each one carries
 * what it was created with:
 *
 *   { key, id, name, username, email, password, status, siteRole, multifactor,
 *     multifactorSecret, recoveryCodes }
 *
 * `password` is undefined for an invited user, who has none.
 * `multifactorSecret` (the TOTP secret, for ../multifactor.js) and
 * `recoveryCodes` (ten, single-use) are only there for a user with
 * multi-factor authentication enabled.
 *
 * A suite is a test file, and has a process of its own, so no other suite
 * sees these.
 ******************************************************************************/

const fixtures = new Map()

/**
 * Get one of the suite's users.
 *
 * @param {string} key The key the suite, or the test, created them with.
 *
 * @returns {Object} The fixture, as described above.
 */
const getFixture = function(key) {
    if ( ! fixtures.has(key) ) {
        throw new Error(`This suite has no fixture user '${key}'. Create it with createSuiteUsers(), `
            + `or, if the test changes it, with createTestUsers() (test/lib/testUsers.js). `
            + `It has: ${[ ...fixtures.keys() ].join(', ') || 'none'}.`)
    }
    return fixtures.get(key)
}

/**
 * Get every user the suite has now, in the order they were created.
 *
 * @returns {Object[]}
 */
const getFixtures = function() {
    return [ ...fixtures.values() ]
}

/**
 * Add a user that's been created.
 *
 * @param {Object} fixture
 *
 * @returns {void}
 */
const addFixture = function(fixture) {
    fixtures.set(fixture.key, fixture)
}

/**
 * Take out a user that's been deleted.
 *
 * @param {string} key
 *
 * @returns {void}
 */
const removeFixture = function(key) {
    fixtures.delete(key)
}

module.exports = {
    getFixture: getFixture,
    getFixtures: getFixtures,
    addFixture: addFixture,
    removeFixture: removeFixture
}
