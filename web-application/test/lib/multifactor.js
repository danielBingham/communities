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
 * TOTP tokens for a fixture with multi-factor authentication enabled,
 * generated as an authenticator app would, from the secret POST /test/user
 * handed back: getFixture('user-mfa').multifactorSecret. Or from the secret
 * PATCH /user/:id hands back when a user starts setting it up, to finish the
 * setup with verifyMultifactorSetup().
 ******************************************************************************/

const { generate } = require('otplib')

const { fetchEndpoint } = require('./fetchEndpoint')
const { useAuthHeader } = require('./authentication')

// The server only accepts the token for the current 30-second step, so a
// token made in the last few seconds of a step can arrive after it's over.
// Rather than risk that, wait for the next step.
const STEP_SECONDS = 30
const MARGIN_SECONDS = 5

const waitForFreshStep = async function() {
    const secondsLeft = STEP_SECONDS - ((Date.now() / 1000) % STEP_SECONDS)
    if ( secondsLeft < MARGIN_SECONDS ) {
        await new Promise((resolve) => setTimeout(resolve, secondsLeft * 1000 + 250))
    }
}

/**
 * The token an authenticator app would show now.
 */
const currentToken = async function(secret) {
    await waitForFreshStep()
    return await generate({ secret: secret })
}

/**
 * A well-formed six-digit token that isn't the current one.
 */
const wrongToken = async function(secret) {
    const token = await currentToken(secret)
    return String((Number(token) + 1) % 1000000).padStart(6, '0')
}

/**
 * The token an authenticator app showed just before the one it shows now: a
 * right one, but out of date.
 *
 * @param {string} secret
 *
 * @returns {Promise<string>}
 */
const previousToken = async function(secret) {
    await waitForFreshStep()
    const now = Math.floor(Date.now() / 1000)
    return await generate({ secret: secret, epoch: now - STEP_SECONDS })
}

/**
 * Finish logging in with Multifactor Authentication, as the login page does
 * once the user enters a token or a recovery code: PATCH /authentication from
 * a session that has logged in with an email and password (loginAs(key)). The
 * server gives the session a new id when it succeeds, so `session` is kept on
 * it. Doesn't throw on a non-2xx.
 *
 * @param {Object} session  The user's session, part way through logging in.
 * @param {Object} body     `{ token }` or `{ recoveryCode }`.
 *
 * @returns {Promise<Object>} `{ status, ok, content, raw }`
 */
const verifyMultifactorLogIn = async function(session, body) {
    const response = await fetchEndpoint('PATCH', '/authentication', { session: session, body: body })
    useAuthHeader(response, session)
    return response
}

/**
 * Finish setting up Multifactor Authentication, as the setup form does once
 * the user enters the token their authenticator app shows: PATCH
 * /authentication from the logged-in session, after PATCH /user/:id started
 * the setup and handed back the secret. The server gives the session a new
 * id when it succeeds, so `session` is kept on it. Doesn't throw on a
 * non-2xx.
 *
 * @param {Object} session  The user's session, mid-setup.
 * @param {string} token    A token from currentToken(secret).
 *
 * @returns {Promise<Object>} `{ status, ok, content, raw }`, with the
 * recovery codes in `content.codes`.
 */
const verifyMultifactorSetup = async function(session, token) {
    const response = await fetchEndpoint('PATCH', '/authentication', { session: session, body: { token: token } })
    useAuthHeader(response, session)
    return response
}

module.exports = {
    currentToken: currentToken,
    wrongToken: wrongToken,
    previousToken: previousToken,
    verifyMultifactorLogIn: verifyMultifactorLogIn,
    verifyMultifactorSetup: verifyMultifactorSetup
}
