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
 * A record of the users each suite has yet to delete, so that a run can delete
 * what a suite leaves behind.
 *
 * Each suite deletes its own users in its `after`. But when a run's
 * interrupted (Ctrl-C), the test processes are stopped where they are, without
 * running it; and a suite could fail to delete one, or crash. So each suite
 * keeps a file, in a temporary directory of the run's, of the users it has
 * now. At the end of the run, passed, failed or interrupted, setup.js deletes
 * any user who's still in one.
 *
 * The files only have the users' keys and ids. Their passwords are never
 * written anywhere.
 ******************************************************************************/

const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')

const { getRunId, getSuiteId } = require('./suite')

/**
 * Get the directory of this run's records.
 *
 * @returns {string}
 */
const getDirectory = function() {
    return path.join(os.tmpdir(), `communities-test-${getRunId()}`)
}

/**
 * Start the run's records. For setup.js, before any suite runs.
 *
 * @returns {void}
 */
const startRecords = function() {
    fs.mkdirSync(getDirectory())
}

/**
 * Record the users this suite has now, in place of what it last recorded.
 *
 * @param {Object[]} fixtures As getFixtures() returns them.
 *
 * @returns {void}
 */
const recordUsers = function(fixtures) {
    const record = {
        // The test file, which the runner runs as the process's main script.
        suite: path.relative(process.cwd(), process.argv[1]),
        users: fixtures.map((fixture) => ({ key: fixture.key, id: fixture.id }))
    }

    // Written to one side and moved into place, so an interruption can't leave
    // half a record.
    const file = path.join(getDirectory(), `${getSuiteId()}.json`)
    fs.writeFileSync(`${file}.new`, JSON.stringify(record))
    fs.renameSync(`${file}.new`, file)
}

/**
 * Get the users the run's suites haven't deleted. For setup.js, once every
 * suite is done.
 *
 * @returns {Object[]} `{ suite, key, id }` for each: the test file that
 * created them, the key it gave them, and their id.
 */
const getLeftoverUsers = function() {
    const leftovers = []
    const files = fs.readdirSync(getDirectory()).filter((file) => file.endsWith('.json'))
    for (const file of files) {
        const record = JSON.parse(fs.readFileSync(path.join(getDirectory(), file), 'utf8'))
        for (const user of record.users) {
            leftovers.push({ suite: record.suite, key: user.key, id: user.id })
        }
    }
    return leftovers
}

/**
 * Delete the run's records.
 *
 * @returns {void}
 */
const deleteRecords = function() {
    fs.rmSync(getDirectory(), { recursive: true, force: true })
}

module.exports = {
    startRecords: startRecords,
    recordUsers: recordUsers,
    getLeftoverUsers: getLeftoverUsers,
    deleteRecords: deleteRecords
}
