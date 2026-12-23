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
 * Update Authentication: documentation/testing/test-cases/Authentication/update/
 *
 * Finishing a log in with Multifactor Authentication, on the page that asks
 * for a code. Every case but those that send a request the page can't, which
 * the integration tests cover.
 *
 * The codes are made from the fixtures' secrets, as an authenticator app
 * makes them, and the fixtures come with their recovery codes. Using a
 * recovery code sends an email, which the tests can't check, so that case is
 * marked partially covered.
 *
 * The server only checks so many wrong codes in a row for an account, which
 * some of these test, and only takes so many PATCH /authentication requests a
 * minute, which these come near. So the tests of the first limit enter most
 * of their wrong codes through the API, whose requests don't count against
 * the second, and each test says how many codes it'll enter in the browser,
 * and waits if there isn't room for them (../../lib/rateLimits.js).
 *
 * Each test is tagged with every suite it's in (see ../../lib/suites.js):
 * all of them 'full-regression', and the Smoke Test's cases 'smoke-test'
 * too.
 ******************************************************************************/

const { describe, it, before, after, afterEach } = require('node:test')
const assert = require('node:assert/strict')

const { loginAs, logout } = require('../../../lib/authentication')
const { getFixture } = require('../../../lib/fixtures')
const { currentToken, previousToken, wrongToken, verifyMultifactorLogIn } = require('../../../lib/multifactor')

const config = require('../../lib/config')
const { startBrowser, stopBrowser, openLoggedOut, cleanUp } = require('../../lib/browser')
const { checkSuite } = require('../../lib/suites')
const { getAccountMenuButton, logOut, submitLogIn, getLogInButton, getLogInForm } = require('../../lib/app')
const { waitForVerificationRoom } = require('../../lib/rateLimits')
const userLib = require('../../lib/users')
const postLib = require('../../lib/posts')

// How many wrong codes and recovery codes in a row the server checks for an
// account, before it won't check any more for a while...
const ATTEMPTS_ALLOWED = 10

// ...and how long that lasts, in milliseconds, with a second over.
const LIMIT_DURATION = 31 * 1000

// Recovery codes only work once, so each test that uses one of
// 'user-mfa-log-in' up has its own.
const RECOVERY_CODE_FOR_LOG_IN = 0
const RECOVERY_CODE_FOR_REUSE = 1

// A well formed recovery code that isn't anyone's.
const WRONG_RECOVERY_CODE = '0'.repeat(14)

describe('Update Authentication', function() {

    before(async function() {
        await startBrowser()
    })

    afterEach(async function(t) {
        await cleanUp(t)
        checkSuite(t)
    })

    after(async function() {
        await stopBrowser()
    })

    /**
     * On the login page, log in with `fixture`'s email and password, and
     * wait for the page that asks for a code.
     *
     * @param {Page} page
     * @param {Object} fixture  As getFixture() gives it, with Multifactor
     * Authentication enabled.
     *
     * @returns {Promise<void>}
     */
    const enterPassword = async function(page, fixture) {
        await submitLogIn(page, fixture)
        await userLib.getMultifactorCodeField(page).waitFor()
        assert.equal(await getAccountMenuButton(page).count(), 0, `Expected not to be logged in without a code.`)
    }

    /**
     * Open a window, log in with `fixture`'s email and password, and wait for
     * the page that asks for a code, once the server has room for the codes
     * the test will enter there.
     *
     * @param {Object} fixture  As enterPassword() takes it.
     * @param {number} codes    How many codes and recovery codes the test
     * enters in the browser in all, right and wrong.
     *
     * @returns {Promise<Object>} `{ context, page }`
     */
    const openMultifactorLogIn = async function(fixture, codes) {
        await waitForVerificationRoom(codes)
        const window = await openLoggedOut({ label: fixture.key })
        await enterPassword(window.page, fixture)
        return window
    }

    /**
     * Enter a code that should be accepted, and assert that it logs the user
     * in.
     *
     * @param {Page} page
     * @param {Object} fixture
     *
     * @returns {Promise<void>}
     */
    const assertCurrentCodeAccepted = async function(page, fixture) {
        const answered = userLib.waitForVerification(page)
        await userLib.submitMultifactorCode(page, await currentToken(fixture.multifactorSecret))
        assert.deepEqual(await answered, { status: 200, errorType: null })
        await assertLoggedIn(page, fixture)
    }

    /**
     * Enter a recovery code that should be accepted, on the page already
     * switched to entering one, and assert that it logs the user in.
     *
     * @param {Page} page
     * @param {Object} fixture
     * @param {string} code
     *
     * @returns {Promise<void>}
     */
    const assertRecoveryCodeAccepted = async function(page, fixture, code) {
        const answered = userLib.waitForVerification(page)
        await userLib.enterRecoveryCode(page, code)
        assert.deepEqual(await answered, { status: 200, errorType: null })
        await assertLoggedIn(page, fixture)
    }

    /**
     * Assert that `page` has finished logging in as `fixture`.
     *
     * @param {Page} page
     * @param {Object} fixture
     *
     * @returns {Promise<void>}
     */
    const assertLoggedIn = async function(page, fixture) {
        await postLib.waitForPostList(page)
        assert.match(await getAccountMenuButton(page).innerText(), new RegExp(fixture.name))
        assert.equal(await userLib.getMultifactorCodeField(page).count(), 0, `Expected not to be asked for a code any more.`)
    }

    /**
     * Enter a code that should be refused as wrong, and assert that the page
     * says so.
     *
     * @param {Page} page
     * @param {string} code
     *
     * @returns {Promise<void>}
     */
    const assertCodeWrong = async function(page, code) {
        const answered = userLib.waitForVerification(page)
        await userLib.submitMultifactorCode(page, code)
        assert.deepEqual(await answered, { status: 404, errorType: 'not-found' })
        await assertSaysWrong(page, /Did you enter the correct token\?/)
    }

    /**
     * Enter a recovery code that should be refused as wrong, on the page
     * already switched to entering one, and assert that the page says so.
     *
     * @param {Page} page
     * @param {string} code
     *
     * @returns {Promise<void>}
     */
    const assertRecoveryCodeWrong = async function(page, code) {
        const answered = userLib.waitForVerification(page)
        await userLib.enterRecoveryCode(page, code)
        assert.deepEqual(await answered, { status: 404, errorType: 'not-found' })
        await assertSaysWrong(page, /Did you enter the correct recovery code\?/)
    }

    /**
     * Assert that the page says what was entered was wrong, not that there
     * have been too many attempts, and hasn't logged the user in.
     *
     * @param {Page} page
     * @param {RegExp} message
     *
     * @returns {Promise<void>}
     */
    const assertSaysWrong = async function(page, message) {
        const errorLocator = userLib.getMultifactorLogInError(page)
        await errorLocator.waitFor()
        assert.match(await errorLocator.innerText(), message)
        assert.equal(await userLib.getMultifactorLimitError(page).count(), 0, `Expected not to be told there were too many attempts.`)
        assert.equal(await getAccountMenuButton(page).count(), 0, `Expected not to be logged in.`)
    }

    /**
     * Assert that the server didn't check what was just entered, because the
     * account has had too many wrong ones, and that the page says so.
     *
     * The error's type is the account's limit ('too-many-attempts'), and not
     * the server's limit on requests ('too-many-requests'), which the page
     * says the same thing about.
     *
     * @param {Page} page
     * @param {Promise<Object>} answered    From waitForVerification().
     *
     * @returns {Promise<void>}
     */
    const assertLimited = async function(page, answered) {
        assert.deepEqual(await answered, { status: 429, errorType: 'too-many-attempts' })
        await userLib.getMultifactorLimitError(page).waitFor()
        assert.equal(await userLib.getMultifactorLogInError(page).count(), 0)
        assert.equal(await getAccountMenuButton(page).count(), 0, `Expected not to be logged in.`)
    }

    /**
     * Log in to the API with `fixture`'s email and password, and enter each
     * of `attempts` there, all of them wrong.
     *
     * @param {Object} fixture
     * @param {Object[]} attempts   Each `{ token }` or `{ recoveryCode }`.
     *
     * @returns {Promise<void>}
     */
    const enterWrongCodesThroughAPI = async function(fixture, attempts) {
        const { session } = await loginAs(fixture.key)
        for (const attempt of attempts) {
            const response = await verifyMultifactorLogIn(session, attempt)
            assert.equal(response.status, 404, `Expected ${JSON.stringify(attempt)} to be refused as wrong.`)
        }
        await logout(session)
    }

    /**
     * Wait until the server checks codes for an account again, after there
     * have been too many wrong ones.
     *
     * @returns {Promise<void>}
     */
    const waitForLimitToEnd = async function() {
        await new Promise((resolve) => setTimeout(resolve, LIMIT_DURATION))
    }

    it('As a user with MFA enabled, I should be required to enter a TOPT token when logging in.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const fixture = getFixture('user-mfa-log-in')
        const { page } = await openMultifactorLogIn(fixture, 1)
        await assertCurrentCodeAccepted(page, fixture)
    })

    it('As a user with MFA enabled, I should be able to use one of my recovery codes in place of a TOPT token.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const fixture = getFixture('user-mfa-log-in')
        const { page } = await openMultifactorLogIn(fixture, 2)

        await userLib.switchToRecoveryCode(page)
        await assertRecoveryCodeWrong(page, WRONG_RECOVERY_CODE)
        await assertRecoveryCodeAccepted(page, fixture, fixture.recoveryCodes[RECOVERY_CODE_FOR_LOG_IN])
    })

    it('As a user who has entered my password but not my MFA token, I cannot access authenticated content.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const { page, context } = await openMultifactorLogIn(getFixture('user-mfa-log-in'), 0)

        // Wherever they go, they're asked for the code.
        for (const path of [ '/', '/friends', '/groups', '/account/profile' ]) {
            await page.goto(path)
            await userLib.getMultifactorCodeField(page).waitFor()
            assert.equal(await getAccountMenuButton(page).count(), 0, `Expected not to be logged in at ${path}.`)
            assert.equal(await page.getByRole('main').getByRole('link').count(), 1, `Expected only the link to enter a recovery code at ${path}.`)
        }

        // The feed isn't theirs to load, with the browser's session.
        const response = await context.request.get(new URL('posts', config.API_ROOT).href, {
            headers: { 'Accept': 'application/json', 'X-Communities-Platform': 'web' }
        })
        assert.equal(response.status(), 401)
        assert.equal((await response.json()).error.type, 'not-authenticated')
    })

    it('As a user with MFA enabled, I should be rate limited when I enter too many invalid TOPT tokens.', { tags: [ 'full-regression' ] }, async function() {
        const fixture = getFixture('user-mfa-limit-codes')
        const { page } = await openMultifactorLogIn(fixture, 5)
        const wrong = await wrongToken(fixture.multifactorSecret)

        // The last wrong code allowed is still checked.
        await enterWrongCodesThroughAPI(fixture, Array(ATTEMPTS_ALLOWED - 1).fill({ token: wrong }))
        await assertCodeWrong(page, wrong)

        // Each one after that isn't checked.
        for (let attempt = 1; attempt <= 2; attempt++) {
            const answered = userLib.waitForVerification(page)
            await userLib.submitMultifactorCode(page, wrong)
            await assertLimited(page, answered)
        }

        // After a while, they are again.
        await waitForLimitToEnd()
        await assertCodeWrong(page, await wrongToken(fixture.multifactorSecret))
        await assertCurrentCodeAccepted(page, fixture)
    })

    it('As a user with MFA enabled, I should only be able to use each recovery code once.', { tags: [ 'full-regression' ] }, async function() {
        const fixture = getFixture('user-mfa-log-in')
        const code = fixture.recoveryCodes[RECOVERY_CODE_FOR_REUSE]
        const { page } = await openMultifactorLogIn(fixture, 2)

        await userLib.switchToRecoveryCode(page)
        await assertRecoveryCodeAccepted(page, fixture, code)
        await logOut(page)

        await enterPassword(page, fixture)
        await userLib.switchToRecoveryCode(page)
        await assertRecoveryCodeWrong(page, code)
    })

    it('As a user with MFA enabled, I should be rate limited when I enter too many invalid recovery codes.', { tags: [ 'full-regression' ] }, async function() {
        const fixture = getFixture('user-mfa-limit-recovery-codes')
        const { page } = await openMultifactorLogIn(fixture, 5)
        await userLib.switchToRecoveryCode(page)

        // The last wrong recovery code allowed is still checked.
        await enterWrongCodesThroughAPI(fixture, Array(ATTEMPTS_ALLOWED - 1).fill({ recoveryCode: WRONG_RECOVERY_CODE }))
        await assertRecoveryCodeWrong(page, WRONG_RECOVERY_CODE)

        // Each one after that isn't checked.
        for (let attempt = 1; attempt <= 2; attempt++) {
            const answered = userLib.waitForVerification(page)
            await userLib.enterRecoveryCode(page, WRONG_RECOVERY_CODE)
            await assertLimited(page, answered)
        }

        // After a while, they are again.
        await waitForLimitToEnd()
        await assertRecoveryCodeWrong(page, WRONG_RECOVERY_CODE)
        await assertRecoveryCodeAccepted(page, fixture, fixture.recoveryCodes[0])
    })

    it('As a user at the MFA screen, I can cancel and return to an unauthenticated state.', { tags: [ 'full-regression' ] }, async function() {
        const { page } = await openMultifactorLogIn(getFixture('user-mfa-log-in'), 0)

        await page.getByRole('button', { name: 'Cancel', exact: true }).click()
        await getLogInButton(page).waitFor()
        assert.equal(new URL(page.url()).pathname, '/')
        assert.equal(await getAccountMenuButton(page).count(), 0, `Expected not to be logged in.`)

        // They'd have to start over: a page that needs a user asks for an
        // email and password, not a code.
        await page.goto('/friends')
        await getLogInForm(page).waitFor()
        assert.equal(await userLib.getMultifactorCodeField(page).count(), 0, `Expected not to be asked for a code.`)
        assert.equal(await getAccountMenuButton(page).count(), 0, `Expected not to be logged in.`)
    })

    it('As a user, a valid TOPT token succeeds after a few failed attempts and clears the counter.', { tags: [ 'full-regression' ] }, async function() {
        const fixture = getFixture('user-mfa-log-in')
        const failedAttempts = 3
        const { page } = await openMultifactorLogIn(fixture, failedAttempts + 2)
        const wrong = await wrongToken(fixture.multifactorSecret)

        for (let attempt = 1; attempt <= failedAttempts; attempt++) {
            await assertCodeWrong(page, wrong)
        }
        await assertCurrentCodeAccepted(page, fixture)

        // Logging in again works the first time.
        await logOut(page)
        await enterPassword(page, fixture)
        await assertCurrentCodeAccepted(page, fixture)
    })

    it('As a user, an out-of-date TOPT token is rejected.', { tags: [ 'full-regression' ] }, async function() {
        const fixture = getFixture('user-mfa-log-in')
        const { page } = await openMultifactorLogIn(fixture, 2)

        // Rather than wait for a code to go out of date, use the one before
        // it.
        await assertCodeWrong(page, await previousToken(fixture.multifactorSecret))
        await assertCurrentCodeAccepted(page, fixture)
    })

    /**
     * Record the PATCH /authentication requests `page` makes from here on, to
     * check that the page didn't send what it said was malformed.
     *
     * @param {Page} page
     *
     * @returns {Request[]} Added to as they're made.
     */
    const recordVerificationRequests = function(page) {
        const requests = []
        page.on('request', (request) => {
            if ( request.method() === 'PATCH' && new URL(request.url()).pathname.endsWith('/authentication') ) {
                requests.push(request)
            }
        })
        return requests
    }

    it('As a user, the MFA token field rejects malformed input.', { tags: [ 'full-regression' ] }, async function() {
        const { page } = await openMultifactorLogIn(getFixture('user-mfa-log-in'), 0)
        const requests = recordVerificationRequests(page)
        const fieldLocator = userLib.getMultifactorCodeField(page)

        // Empty.
        await userLib.submitMultifactorCode(page, '')
        assert.match(await userLib.getFieldDescription(fieldLocator), /Please enter your multifactor authentication token\./)

        // Too short.
        await userLib.submitMultifactorCode(page, '12345')
        assert.match(await userLib.getFieldDescription(fieldLocator), /The code must be 6 digits in length\./)

        // Too long: the field doesn't take any more than six.
        await fieldLocator.fill('')
        await fieldLocator.pressSequentially('12345678')
        assert.equal(await fieldLocator.inputValue(), '123456')

        assert.equal(requests.length, 0, `Expected nothing malformed to be sent.`)
        assert.equal(await getAccountMenuButton(page).count(), 0, `Expected not to be logged in.`)
    })

    it('As a user, the recovery code field rejects malformed input.', { tags: [ 'full-regression' ] }, async function() {
        const { page } = await openMultifactorLogIn(getFixture('user-mfa-log-in'), 0)
        const requests = recordVerificationRequests(page)
        await userLib.switchToRecoveryCode(page)
        const fieldLocator = userLib.getRecoveryCodeField(page)

        // Empty.
        await userLib.enterRecoveryCode(page, '')
        assert.match(await userLib.getFieldDescription(fieldLocator), /Please enter your recovery code\./)

        // Too short.
        await userLib.enterRecoveryCode(page, WRONG_RECOVERY_CODE.substring(1))
        assert.match(await userLib.getFieldDescription(fieldLocator), /Your recovery code must be 14 characters long/)

        // Too long: the field doesn't take any more than fourteen.
        await fieldLocator.fill('')
        await fieldLocator.pressSequentially(`${WRONG_RECOVERY_CODE}ab`)
        assert.equal(await fieldLocator.inputValue(), WRONG_RECOVERY_CODE)

        assert.equal(requests.length, 0, `Expected nothing malformed to be sent.`)
        assert.equal(await getAccountMenuButton(page).count(), 0, `Expected not to be logged in.`)
    })

    it('As a user, switching between the TOPT and recovery code views keeps my pending login.', { tags: [ 'full-regression' ] }, async function() {
        const fixture = getFixture('user-mfa-log-in')
        const { page } = await openMultifactorLogIn(fixture, 1)

        await userLib.switchToRecoveryCode(page)
        assert.equal(await userLib.getMultifactorCodeField(page).count(), 0)
        await userLib.switchToMultifactorCode(page)
        assert.equal(await userLib.getRecoveryCodeField(page).count(), 0)

        // The code is all they need.
        await assertCurrentCodeAccepted(page, fixture)
    })

    it('As a user, invalid TOPT tokens and invalid recovery codes count toward the same rate limit.', { tags: [ 'full-regression' ] }, async function() {
        const fixture = getFixture('user-mfa-limit-both')
        const { page } = await openMultifactorLogIn(fixture, 5)
        const wrong = await wrongToken(fixture.multifactorSecret)

        // Half of the wrong ones allowed are codes, and half recovery codes.
        // The last of each is still checked.
        const attemptsOfEach = ATTEMPTS_ALLOWED / 2
        await enterWrongCodesThroughAPI(fixture, [
            ...Array(attemptsOfEach - 1).fill({ token: wrong }),
            ...Array(attemptsOfEach - 1).fill({ recoveryCode: WRONG_RECOVERY_CODE })
        ])
        await assertCodeWrong(page, wrong)
        await userLib.switchToRecoveryCode(page)
        await assertRecoveryCodeWrong(page, WRONG_RECOVERY_CODE)

        // Neither is checked after that.
        const recoveryCodeAnswered = userLib.waitForVerification(page)
        await userLib.enterRecoveryCode(page, WRONG_RECOVERY_CODE)
        await assertLimited(page, recoveryCodeAnswered)

        await userLib.switchToMultifactorCode(page)
        const codeAnswered = userLib.waitForVerification(page)
        await userLib.submitMultifactorCode(page, wrong)
        await assertLimited(page, codeAnswered)

        // After a while, the right code is accepted.
        await waitForLimitToEnd()
        await assertCurrentCodeAccepted(page, fixture)
    })
})
