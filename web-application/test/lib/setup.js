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
 * Starts a test run, and cleans up after it.
 *
 * Every integration test script passes this file to Node's test runner with
 * --test-global-setup (see package.json); the end-to-end test scripts pass
 * test/e2e/setup.js, which runs this one. globalSetup runs once, in the
 * runner's own process, before any test file; globalTeardown runs once after
 * the last one, whether the tests passed, failed or were interrupted.
 *
 * globalSetup gives the run its id, which every suite marks what it makes with
 * (suite.js), and checks that the server will create users for the tests, so
 * that a run that can't work stops before it starts, saying why.
 *
 * Each suite creates its own users, and deletes them when it's done
 * (testUsers.js). globalTeardown deletes any a suite left behind
 * (leftovers.js). If a run is killed outright, its users stay: harmless, since
 * nobody has their passwords, and easy to spot, since their emails all start
 * with communities-test-<run>-.
 ******************************************************************************/

const crypto = require('node:crypto')

const { startRecords, getLeftoverUsers, deleteRecords } = require('./leftovers')
const { RUN_ID_VARIABLE } = require('./suite')
const { createSuiteUsers, deleteSuiteUsers, deleteUserById } = require('./testUsers')

// Node finds these two by reading `module.exports` without running it, so
// they stay named functions exported by name below. Written as methods in
// the object literal, they'd be skipped without a word.

async function globalSetup() {
    // The runner starts the test processes after this, and they inherit it.
    process.env[RUN_ID_VARIABLE] = crypto.randomBytes(4).toString('hex')
    startRecords()

    try {
        await createSuiteUsers({ 'setup': { name: 'Test User Setup' } })
        await deleteSuiteUsers()
    } catch (error) {
        // The runner stops when this throws, without calling globalTeardown.
        deleteRecords()
        throw error
    }

    console.log(`Starting test run ${process.env[RUN_ID_VARIABLE]}.`)
}

async function globalTeardown() {
    const failures = []
    for (const { suite, key, id } of getLeftoverUsers()) {
        try {
            await deleteUserById(id)
            console.log(`Deleted '${key}', User(${id}), which ${suite} left behind.`)
        } catch (error) {
            failures.push(`${key}, from ${suite}: ${error.message}`)
        }
    }
    deleteRecords()

    if ( failures.length > 0 ) {
        // The runner doesn't show an error thrown here, so say it and fail
        // the run.
        console.error(`Couldn't delete ${failures.length} fixture users; `
            + `they're left on the server:\n  ${failures.join('\n  ')}`)
        process.exitCode = 1
    }
}

module.exports = { globalSetup, globalTeardown }
