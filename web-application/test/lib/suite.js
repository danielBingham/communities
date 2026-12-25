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
 * What tells a suite's fixtures and content from everyone else's.
 *
 * Suites run at the same time, against the same server, and on staging so do
 * other people and other test runs. So whatever a suite makes is marked with
 * one or both of these, which keeps it from colliding with anyone else's, and
 * lets the suite find exactly what it made:
 *
 *   run id     One for the whole test run: 8 hex digits, made by setup.js. The
 *              usernames and emails of a run's users all have it, so any left
 *              behind can be traced to their run.
 *   suite id   One for each suite: 6 hex digits, made here. A suite is a test
 *              file: Node's test runner gives each one a process of its own,
 *              so this module is loaded, and the id made, once for each.
 *
 * Text that's shown or searched for (users' names, posts, groups' titles) has
 * only the suite id, since it has to be short: a notification quotes only the
 * first 20 characters of a post.
 ******************************************************************************/

const crypto = require('node:crypto')

// setup.js sets this before the runner starts the test processes, which
// inherit it.
const RUN_ID_VARIABLE = 'COMMUNITIES_TEST_RUN_ID'

const suiteId = crypto.randomBytes(3).toString('hex')

/**
 * Get the id of this test run.
 *
 * @returns {string}
 */
const getRunId = function() {
    const runId = process.env[RUN_ID_VARIABLE]
    if ( ! runId ) {
        throw new Error(`This isn't part of a test run. Run the tests through 'npm run test:integration' or `
            + `'npm run test:e2e' (or their :staging and :single variants), whose setup starts one; `
            + `see documentation/testing/test-library.md.`)
    }
    return runId
}

/**
 * Get the id of this suite: of the test file this process is running.
 *
 * @returns {string}
 */
const getSuiteId = function() {
    return suiteId
}

module.exports = {
    RUN_ID_VARIABLE: RUN_ID_VARIABLE,
    getRunId: getRunId,
    getSuiteId: getSuiteId
}
