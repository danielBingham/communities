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
 * The secret the server's test endpoints need: its configuration's
 * `test.secret` (see server/controllers/TestController.js).
 ******************************************************************************/

const fs = require('node:fs')
const path = require('node:path')

const dotenv = require('dotenv')

const { API_ROOT } = require('./fetchEndpoint')

const SECRET_VARIABLE = 'COMMUNITIES_TEST_SECRET'

// The .env files a local server reads, in its order (server/config/index.js):
// web-application's, then the repository root's.
const ENV_FILES = [
    path.join(__dirname, '..', '..', '.env'),
    path.join(__dirname, '..', '..', '..', '.env')
]

const LOCAL_HOSTS = [ 'localhost', '127.0.0.1', '[::1]' ]

/**
 * Get the server's test secret: COMMUNITIES_TEST_SECRET, or, when the server
 * is on this machine, the value in its .env. A local .env is never sent to
 * another server.
 *
 * @returns {string}
 */
const getTestSecret = function() {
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

module.exports = {
    SECRET_VARIABLE: SECRET_VARIABLE,
    getTestSecret: getTestSecret
}
