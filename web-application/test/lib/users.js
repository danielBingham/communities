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

const crypto = require('node:crypto')

const { fetchEndpoint } = require('./fetchEndpoint')
const { useAuthHeader } = require('./authentication')
const { getFixture } = require('./fixtures')

// ============================================================================
// Accounts the tests make
// ============================================================================

/**
 * Get the test run, as the fixtures' emails name it:
 * communities-test-<run>-<n>@. The accounts a test registers or invites get
 * emails like theirs, so any left behind are easy to spot.
 *
 * @returns {string}
 */
const getRun = function() {
    return /^communities-test-([a-z0-9]+)-/.exec(getFixture('user1').email)[1]
}

/**
 * An email address unique to the test, like the fixtures': at Mailinator,
 * so anything the server sends to it goes somewhere harmless.
 *
 * @param {string} label    What the account is for: lower case letters,
 * digits and dashes.
 *
 * @returns {string}
 */
const uniqueEmail = function(label) {
    return `communities-test-${getRun()}-${label}-${crypto.randomBytes(3).toString('hex')}@mailinator.com`
}

/**
 * A username unique to the test.
 *
 * @param {string} label    What the account is for: lower case letters,
 * digits and dashes.
 *
 * @returns {string}
 */
const uniqueUsername = function(label) {
    return `test-${getRun()}-${label}-${crypto.randomBytes(3).toString('hex')}`
}

/**
 * A password long enough for registration, unique to the test.
 *
 * @returns {string}
 */
const uniquePassword = function() {
    return crypto.randomBytes(18).toString('base64url')
}

/**
 * The date of birth of someone who turned `years` old today, as the
 * registration form takes it: 'YYYY-MM-DD'.
 *
 * @param {number} years
 *
 * @returns {string}
 */
const birthdateYearsAgo = function(years) {
    const date = new Date()
    date.setUTCFullYear(date.getUTCFullYear() - years)
    return date.toISOString().substring(0, 10)
}

// ============================================================================
// Requests
// ============================================================================

/**
 * Register a new account as a visitor: POST /users from a session that isn't
 * logged in. When it succeeds, the server logs the session in as the new
 * user, so `session` is kept on the session it hands back. Doesn't throw on
 * a non-2xx, so callers can check a refusal.
 *
 * @param {Object} session  A session that isn't logged in, from initialize().
 * @param {Object} user     What the registration form sends: name, username,
 * email, password and birthdate.
 *
 * @returns {Promise<Object>} `{ status, ok, content, raw }`
 */
const registerUser = async function(session, user) {
    const response = await fetchEndpoint('POST', '/users', { session: session, body: user })
    useAuthHeader(response, session)
    return response
}

/**
 * Invite someone by email, as the logged-in user: POST /users from a logged
 * in session. Doesn't throw on a non-2xx, so callers can check a refusal.
 *
 * @param {Object} session  The inviter's session.
 * @param {string} email
 *
 * @returns {Promise<Object>} `{ status, ok, content, raw }`
 */
const inviteUser = async function(session, email) {
    return await fetchEndpoint('POST', '/users', { session: session, body: { email: email } })
}

// Fetch a single user by id and return the raw fetchEndpoint result
// ({ status, ok, content, raw }).  Mirrors lib/groups.getGroup and
// lib/posts.getPost -- it does not throw on non-2xx so callers (e.g. the
// permission tests) can assert on the status and error body of a denied read.
const getUser = async function(session, userId) {
    return await fetchEndpoint('GET', `/user/${encodeURIComponent(userId)}`, { session: session })
}

/**
 * GET /users with `query` as its search parameters, such as
 * `{ admin: true, sort: 'active' }`.  Doesn't throw on a non-2xx, so callers
 * can check a denied query.
 *
 * @param {Object} session The session, from loginAs() or initialize().
 * @param {Object} [query] The search parameters.
 *
 * @returns {Promise<Object>} The fetchEndpoint() result: `{ status, ok, content, raw }`.
 */
const getUsers = async function(session, query) {
    const search = new URLSearchParams(query ?? {}).toString()
    return await fetchEndpoint('GET', search ? `/users?${search}` : '/users', { session: session })
}

// PATCH a user and return the raw fetchEndpoint result.  `body` MUST include an
// `id` matching `userId` -- the controller rejects a patch whose body id does
// not match the route.
const patchUser = async function(session, userId, body) {
    return await fetchEndpoint('PATCH', `/user/${encodeURIComponent(userId)}`, { session: session, body: body })
}

// Set the authenticated user's `privacy__view_friends` column, which governs who
// may query their relationships.  Valid values come from the user_privacy enum:
// 'me', 'friends', 'friends-of-friends', 'public'.
const setViewFriendsPrivacy = async function(session, userId, value) {
    const response = await patchUser(session, userId, { id: userId, privacyViewFriends: value })
    if ( ! response.ok ) {
        throw new Error(`Failed to set privacyViewFriends='${value}' for User(${userId}): ${response.status} ${JSON.stringify(response.content)}`)
    }
    return response.content.entity
}

// Set a single key inside the authenticated user's `settings` JSON blob.
//
// IMPORTANT: PATCH /user replaces `settings` wholesale -- there is no server-side
// merge -- so this merges against `currentSettings` before sending.  Always pass
// the settings snapshot captured at login (`loginAs(...).user.settings`), never
// `{}`, or the fixture's notification preferences get wiped and the account
// starts emailing mailinator again.
const setUserSetting = async function(session, userId, currentSettings, key, value) {
    const settings = { ...(currentSettings ?? {}), [key]: value }

    const response = await patchUser(session, userId, { id: userId, settings: settings })
    if ( ! response.ok ) {
        throw new Error(`Failed to set settings.${key}='${value}' for User(${userId}): ${response.status} ${JSON.stringify(response.content)}`)
    }
    return response.content.entity
}

/**
 * Replace the user's whole `settings` blob with `settings`. PATCH /user
 * doesn't merge settings, so `settings` must hold every setting the account
 * should keep: start from the snapshot captured at login
 * (`loginAs(...).user.settings`).
 *
 * @param {Object} session
 * @param {string} userId
 * @param {Object} settings
 *
 * @returns {Promise<User>}
 */
const setUserSettings = async function(session, userId, settings) {
    const response = await patchUser(session, userId, { id: userId, settings: settings })
    if ( ! response.ok ) {
        throw new Error(`Failed to set the settings of User(${userId}): ${response.status} ${JSON.stringify(response.content)}`)
    }
    return response.content.entity
}

/**
 * As a site admin, set another user's account status: 'confirmed' or
 * 'banned', as the admin user list's menu does.
 *
 * @param {Object} adminSession A site admin's session.
 * @param {string} userId
 * @param {string} status
 *
 * @returns {Promise<User>}
 */
const setUserStatus = async function(adminSession, userId, status) {
    const response = await patchUser(adminSession, userId, { id: userId, status: status })
    if ( ! response.ok ) {
        throw new Error(`Failed to set the status of User(${userId}) to '${status}': ${response.status} ${JSON.stringify(response.content)}`)
    }
    return response.content.entity
}

/**
 * DELETE /user/:id, and return the raw fetchEndpoint result without throwing,
 * so a caller can check the status.
 *
 * @param {Object} session The user's own session, or a site admin's.
 * @param {string} userId
 *
 * @returns {Promise<Object>} `{ status, ok, content, raw }`
 */
const deleteUser = async function(session, userId) {
    return await fetchEndpoint('DELETE', `/user/${encodeURIComponent(userId)}`, { session: session })
}

/**
 * As a site admin, find the user with exactly this email, in any status
 * (invited, unconfirmed and banned users included), or null if there's none.
 * For the tests that register or invite accounts that aren't fixtures, to
 * learn their ids.
 *
 * @param {Object} adminSession A site admin's session.
 * @param {string} email
 *
 * @returns {Promise<User|null>}
 */
const findUserByEmail = async function(adminSession, email) {
    const response = await getUsers(adminSession, { admin: true, email: email })
    if ( ! response.ok ) {
        throw new Error(`Failed to search for the user with email '${email}': ${response.status} ${JSON.stringify(response.content)}`)
    }

    // The search matches part of an email, so pick out the exact one.
    for (const id of response.content.list) {
        const user = response.content.dictionary[id]
        if ( user.email === email ) {
            return user
        }
    }
    return null
}

/**
 * As a site admin, delete the user with this email, if there is one. For
 * cleaning up the accounts a test registered or invited, whether or not the
 * test got as far as making them.
 *
 * @param {Object} adminSession A site admin's session.
 * @param {string} email
 *
 * @returns {Promise<void>}
 */
const deleteUserByEmail = async function(adminSession, email) {
    const user = await findUserByEmail(adminSession, email)
    if ( user === null ) {
        return
    }

    const response = await deleteUser(adminSession, user.id)
    if ( ! response.ok ) {
        throw new Error(`Failed to delete User(${user.id}) <${email}>: ${response.status} ${JSON.stringify(response.content)}`)
    }
}

// Teardown counterpart to setUserSetting: put the whole `settings` blob back to
// the snapshot captured at login.
const restoreUserSettings = async function(session, userId, originalSettings) {
    const response = await patchUser(session, userId, { id: userId, settings: originalSettings ?? {} })
    if ( ! response.ok ) {
        throw new Error(`Failed to restore settings for User(${userId}): ${response.status} ${JSON.stringify(response.content)}`)
    }
    return response.content.entity
}

module.exports = {
    uniqueEmail: uniqueEmail,
    uniqueUsername: uniqueUsername,
    uniquePassword: uniquePassword,
    birthdateYearsAgo: birthdateYearsAgo,

    registerUser: registerUser,
    inviteUser: inviteUser,
    getUser: getUser,
    getUsers: getUsers,
    patchUser: patchUser,
    setViewFriendsPrivacy: setViewFriendsPrivacy,
    setUserSetting: setUserSetting,
    setUserSettings: setUserSettings,
    setUserStatus: setUserStatus,
    deleteUser: deleteUser,
    findUserByEmail: findUserByEmail,
    deleteUserByEmail: deleteUserByEmail,
    restoreUserSettings: restoreUserSettings
}
