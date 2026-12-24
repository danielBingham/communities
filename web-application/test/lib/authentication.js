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

const { fetchEndpoint } = require('./fetchEndpoint')

const { getFixture } = require('./fixtures')

/**
 * Log in a user the tests created, in a session of their own.
 *
 * @param {Object} fixture The user, as fixtures/index.js describes them.
 *
 * @returns {Promise<Object>} `{ session, user, fixture }`: the session, the
 * authenticated user record, and `fixture`, password included.
 */
const loginAsFixture = async function(fixture) {
    const session = await initialize()
    const user = await login({ email: fixture.email, password: fixture.password }, session)
    return { session, user, fixture }
}

/**
 * Log in one of the fixtures every file in the run shares, by its key in
 * fixtures/users.js.
 *
 * @param {string} key
 *
 * @returns {Promise<Object>} `{ session, user, fixture }`, as
 * loginAsFixture() returns them.
 */
const loginAs = async function(key) {
    return await loginAsFixture(getFixture(key))
}

const initialize = async function() {
    const response = await fetchEndpoint('GET', '/system/initialization')

    if ( ! response.ok ) {
        throw new Error('Initialization failed.')
    }

    const csrf = response.content.csrf

    if ( ! response.raw.headers.has('X-Communities-Auth') ) {
        throw new Error('Missing authentication header.')
    }
    const auth = response.raw.headers.get('X-Communities-Auth')

    return {
        csrf: csrf,
        auth: auth
    }
}

/**
 * Keep `session` on the session the server is using. Logging in or out,
 * registering, and finishing Multifactor Authentication setup each give the
 * session a new id, which comes back in the X-Communities-Auth header.
 *
 * @param {Object} response The fetchEndpoint() result.
 * @param {Object} session  The session the request was sent with.
 */
const useAuthHeader = function(response, session) {
    if ( response.raw.headers.has('X-Communities-Auth') ) {
        session.auth = response.raw.headers.get('X-Communities-Auth')
    }
}

const login = async function(credentials, session) {
    const response = await fetchEndpoint('POST', '/authentication', {
        body: credentials,
        session: session
    })

    if ( ! response.ok ) {
        throw new Error('Authentication failed.')
    }

    useAuthHeader(response, session)

    return response.content.session.user
}

const logout = async function(session) {
    const response = await fetchEndpoint('DELETE', '/authentication', { session: session })

    if ( ! response.ok ) {
        throw new Error('Failed to destroy the session.')
    }

    useAuthHeader(response, session)

    return response.content
}

/**
 * Get the user `session` is logged in as, from GET /authentication, or null
 * when it isn't logged in: it never was, or the session has ended.
 *
 * GET /authentication reloads the user, and ends the session itself when the
 * user has been banned, so this can't show whether banning someone ended
 * their sessions: send that session any other request instead.
 *
 * @param {Object} session
 *
 * @returns {Promise<User|null>}
 */
const getSessionUser = async function(session) {
    const response = await fetchEndpoint('GET', '/authentication', { session: session })

    if ( ! response.ok ) {
        throw new Error(`Failed to get the session: ${response.status} ${JSON.stringify(response.content)}`)
    }

    return response.content?.session?.user ?? null
}

module.exports = {
    initialize: initialize,
    login: login,
    logout: logout,
    loginAs: loginAs,
    loginAsFixture: loginAsFixture,
    useAuthHeader: useAuthHeader,
    getSessionUser: getSessionUser
}
