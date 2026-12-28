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
 * Prints how many of the end-to-end tests' spec files to run at once. The
 * test:e2e scripts (see package.json) pass it to Node's test runner as
 * --test-concurrency, which has to be on the command line, so it can't be set
 * in setup.js.
 *
 * It's half of what this machine can run in parallel: each spec file has a
 * browser of its own, and running locally, they share the machine with the
 * server, the worker, the database and Redis. Set in the environment:
 *
 *   E2E_CONCURRENCY  How many spec files to run at once instead. 1 runs them
 *                    one after another.
 *   E2E_HEADED       When it's 'true', they run one after another, unless
 *                    E2E_CONCURRENCY says otherwise: there's one of them to
 *                    watch, and headed browsers share the desktop's focus and
 *                    clipboard.
 ******************************************************************************/

const os = require('node:os')

/**
 * Get how many spec files to run at once.
 *
 * @returns {number}
 */
const getConcurrency = function() {
    if ( process.env.E2E_CONCURRENCY !== undefined ) {
        const concurrency = Number(process.env.E2E_CONCURRENCY)
        if ( ! Number.isInteger(concurrency) || concurrency < 1 ) {
            throw new Error(`E2E_CONCURRENCY must be a whole number of at least 1, but it's '${process.env.E2E_CONCURRENCY}'.`)
        }
        return concurrency
    }

    if ( process.env.E2E_HEADED === 'true' ) {
        return 1
    }

    return Math.max(1, Math.floor(os.availableParallelism() / 2))
}

// setup.js requires this too, to say how many it is.
if ( require.main === module ) {
    console.log(getConcurrency())
}

module.exports = {
    getConcurrency: getConcurrency
}
