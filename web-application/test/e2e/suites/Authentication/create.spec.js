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
 * Create Authentication: documentation/testing/test-cases/Authentication/create/
 *
 * Logging in, through the login page: every case but the one that sends a
 * request the login form can't (neither an email nor a token), which the
 * integration tests cover.
 *
 * openAs() logs in through the API, so these open windows that aren't logged
 * in and log in themselves.
 *
 * Each test is tagged with every suite it's in (see ../../lib/suites.js):
 * all of them 'full-regression', and the Smoke Test's cases 'smoke-test'
 * too.
 ******************************************************************************/

const { describe, it, before, after, afterEach } = require('node:test')
const assert = require('node:assert/strict')

const { initialize, login } = require('../../../lib/authentication')
const { createSuiteUsers, deleteSuiteUsers, createTestUsers } = require('../../../lib/testUsers')
const { getFixture } = require('../../../lib/fixtures')

const { startBrowser, stopBrowser, openLoggedOut, cleanUp } = require('../../lib/browser')
const { checkSuite } = require('../../lib/suites')
const {
    getAccountMenuButton, followHeaderLink, logOut, logIn, submitLogIn, getLogInForm, getLogInError, getLogInButton
} = require('../../lib/app')
const userLib = require('../../lib/users')
const postLib = require('../../lib/posts')

// What the login form says when the server refuses a log in, whatever the
// reason...
const LOG_IN_FAILED = 'Login failed.'

// ...and when there have been too many wrong passwords.
const LOCKED_OUT = 'Too many failed attempts. Please wait 15 minutes and try again.'

// How many wrong passwords in a row lock an account.
const ATTEMPTS_ALLOWED = 10

describe('Create Authentication', function() {

    let user1 = null

    before(async function() {
        await startBrowser()

        await createSuiteUsers({
            'user1': { name: 'Test User1' },
            'user-unconfirmed': { name: 'Test User Unconfirmed', status: 'unconfirmed' },
            'user-invited': { name: 'Test User Invited', status: 'invited' },
            'user-banned': { name: 'Test User Banned', status: 'banned' }
        })

        user1 = getFixture('user1')
    })

    afterEach(async function(t) {
        await cleanUp(t)
        checkSuite(t)
    })

    after(async function() {
        await stopBrowser()
        await deleteSuiteUsers()
    })

    /**
     * Assert that the user on `page` is logged in as `user`, by using the
     * app: get around it, make a post, and view it.
     *
     * @param {Page} page   A window on the feed.
     * @param {Object} user `{ name, username }`
     *
     * @returns {Promise<void>}
     */
    const assertCanUseApp = async function(page, user) {
        assert.match(await getAccountMenuButton(page).innerText(), new RegExp(user.name))
        assert.equal(await getLogInButton(page).count(), 0, `Expected no "Log In" button.`)

        // Get around the app...
        await followHeaderLink(page, 'Friends')
        await page.waitForURL((url) => url.pathname === '/friends')
        await userLib.waitForUserList(page, 'Friends')
        await followHeaderLink(page, 'Feeds')
        await page.waitForURL((url) => url.pathname === '/')
        await postLib.waitForPostList(page)

        // ...make a post...
        const text = postLib.uniqueText('Logged in')
        await postLib.openPostForm(page)
        await postLib.getPostFormTextbox(page).fill(text)
        await postLib.submitPost(page, '/')
        await postLib.waitForPostList(page)
        const postLocator = postLib.getPostByText(page, text)
        assert.equal(await postLocator.count(), 1, `Expected the post on the feed.`)

        // ...and view it on its own page.
        await page.goto(await postLib.getPermalink(postLocator))
        await postLib.waitForPermalinkPage(page)
        assert.ok(new URL(page.url()).pathname.startsWith(`/${user.username}/`), `Expected the post to be ${user.username}'s.`)
        assert.equal(await postLib.getPostContent(postLib.getPostByText(page, text)).innerText(), text)
    }

    /**
     * Log in through the login page with `credentials` the server should
     * refuse, and get how it refused them and what the form says about it.
     *
     * @param {Page} page
     * @param {Object} credentials `{ email, password }`
     *
     * @returns {Promise<Object>} `{ errorType, message }`
     */
    const failToLogIn = async function(page, credentials) {
        const answered = page.waitForResponse((response) => response.request().method() === 'POST'
            && new URL(response.url()).pathname.endsWith('/authentication'))
        await submitLogIn(page, credentials)
        const response = await answered
        assert.equal(response.ok(), false, `Expected the log in to be refused.`)
        const body = await response.json()

        await getLogInError(page).waitFor()
        const message = (await getLogInError(page).innerText()).trim()

        assert.equal(await getAccountMenuButton(page).count(), 0, `Expected not to be logged in.`)
        return { errorType: body.error.type, message: message }
    }

    it('As a user, I can log in from the splash page.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const { page } = await openLoggedOut()

        // The splash page has two "Log in" links, one at its top and one at
        // its end.
        await page.goto('/')
        await page.getByRole('main').getByRole('link', { name: 'Log in', exact: true }).first().click()
        await page.waitForURL((url) => url.pathname === '/login')

        const formLocator = getLogInForm(page)
        await formLocator.getByRole('textbox', { name: 'Email', exact: true }).fill(user1.email)
        await formLocator.getByRole('textbox', { name: 'Password', exact: true }).fill(user1.password)
        await formLocator.getByRole('button', { name: 'Log In' }).click()

        await getAccountMenuButton(page).waitFor()
        await assertCanUseApp(page, user1)
        await logOut(page)
        assert.equal(await getAccountMenuButton(page).count(), 0, `Expected to be logged out.`)
    })

    it('As a user, I can log in through the Login page.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const { page } = await openLoggedOut()

        await logIn(page, user1)
        await assertCanUseApp(page, user1)
        await logOut(page)
        assert.equal(await getAccountMenuButton(page).count(), 0, `Expected to be logged out.`)
    })

    it(`As a user who hasn't confirmed my email, logging in takes me to email confirmation.`, { tags: [ 'full-regression' ] }, async function() {
        const fixture = getFixture('user-unconfirmed')
        const { page } = await openLoggedOut({ label: fixture.key })

        await submitLogIn(page, fixture)
        await page.waitForURL((url) => url.pathname === '/email-confirmation')
        await userLib.waitForEmailConfirmationPage(page)
        assert.equal(await page.getByText(`"${fixture.email}"`).count(), 1, `Expected the page to name the email to check.`)

        // There's no way around it.
        await page.goto('/friends')
        await page.waitForURL((url) => url.pathname === '/email-confirmation')
        await userLib.waitForEmailConfirmationPage(page)
        assert.equal(await getAccountMenuButton(page).count(), 0, `Expected no way into the app.`)
    })

    it(`As a user who hasn't accepted the Terms of Service, logging in takes me to them, and I can't skip past them.`, { tags: [ 'full-regression' ] }, async function(t) {
        await createTestUsers(t, {
            'user-terms-of-service': { name: 'Test User Terms Of Service', notices: { termsOfService: false, welcomeNotice: true } }
        })
        const fixture = getFixture('user-terms-of-service')
        const { page } = await openLoggedOut({ label: fixture.key })
        const acceptLocator = page.getByRole('button', { name: 'Accept Terms of Service', exact: true })

        await submitLogIn(page, fixture)
        await page.waitForURL((url) => url.pathname === '/accept-terms-of-service')
        await acceptLocator.waitFor()
        assert.equal(await page.getByText('please read and accept our Terms of Service').count(), 1, `Expected to be asked to accept them.`)

        // They're all there: sections A to P, each but P with its short
        // version.
        const sections = await userLib.getTermsOfServiceSections(page)
        assert.deepEqual(sections.map((section) => section.letter), [ ...'ABCDEFGHIJKLMNOP' ])
        for (const section of sections) {
            assert.ok(section.title.length > 0, `Expected section ${section.letter} to have a title.`)
            assert.equal(section.hasShortVersion, section.letter !== 'P',
                `Expected section ${section.letter} ${section.letter === 'P' ? 'not ' : ''}to have a short version.`)
        }

        // There's no way around them.
        await page.goto('/friends')
        await page.waitForURL((url) => url.pathname === '/accept-terms-of-service')
        await acceptLocator.waitFor()
        assert.equal(await getAccountMenuButton(page).count(), 0, `Expected no way into the app.`)

        // Accepting them is the way in...
        await userLib.acceptTermsOfService(page)
        await postLib.waitForPostList(page)
        assert.equal(new URL(page.url()).pathname, '/')

        // ...and they're only asked for once.
        await logOut(page)
        await logIn(page, fixture)
        await postLib.waitForPostList(page)
        assert.equal(new URL(page.url()).pathname, '/')
        assert.equal(await acceptLocator.count(), 0, `Expected not to be asked to accept the Terms of Service again.`)
    })

    it(`As someone who has been invited but hasn't registered, I can't log in.`, { tags: [ 'full-regression' ] }, async function() {
        const { page } = await openLoggedOut()
        const invited = await failToLogIn(page, { email: getFixture('user-invited').email, password: userLib.uniquePassword() })
        const wrongPassword = await failToLogIn(page, { email: user1.email, password: userLib.uniquePassword() })

        assert.equal(invited.message, LOG_IN_FAILED)
        assert.deepEqual(invited, wrongPassword, `Expected the same answer as for a wrong password.`)
    })

    it('As a user, I get temporarily locked out after too many attempts.', { tags: [ 'full-regression' ] }, async function(t) {
        await createTestUsers(t, { 'user-lockout': { name: 'Test User Lockout' } })
        const fixture = getFixture('user-lockout')
        const { page } = await openLoggedOut({ label: fixture.key })
        const wrongPassword = { email: fixture.email, password: userLib.uniquePassword() }

        // All but the last attempt go through the API, which is quicker.
        const session = await initialize()
        for (let attempt = 1; attempt < ATTEMPTS_ALLOWED; attempt++) {
            await assert.rejects(login(wrongPassword, session), /Authentication failed\./)
        }

        // The last one is still refused for its password...
        const failure = await failToLogIn(page, wrongPassword)
        assert.deepEqual(failure, { errorType: 'authentication-failed', message: LOG_IN_FAILED })

        // ...and then the account's locked out, even with the right password.
        const locked = await failToLogIn(page, fixture)
        assert.deepEqual(locked, { errorType: 'authentication-timeout', message: LOCKED_OUT })
    })

    it(`As a user who has logged in from another tab, logging in from this one takes me into the app.`, { tags: [ 'full-regression' ] }, async function() {
        const { page, context } = await openLoggedOut()
        await page.goto('/login')
        await getLogInForm(page).waitFor()

        // They log in from another tab, which this one doesn't know about.
        const otherPage = await context.newPage()
        await logIn(otherPage, user1)
        await postLib.waitForPostList(otherPage)

        const failure = page.waitForResponse((response) => response.request().method() === 'POST'
            && new URL(response.url()).pathname.endsWith('/authentication'))
        await getLogInForm(page).getByRole('textbox', { name: 'Email', exact: true }).fill(user1.email)
        await getLogInForm(page).getByRole('textbox', { name: 'Password', exact: true }).fill(user1.password)
        await getLogInForm(page).getByRole('button', { name: 'Log In', exact: true }).click()
        assert.equal((await failure).status(), 400)

        await postLib.waitForPostList(page)
        assert.match(await getAccountMenuButton(page).innerText(), new RegExp(user1.name))
    })

    it('As a user, I can only log in with the correct password.', { tags: [ 'full-regression' ] }, async function() {
        const { page } = await openLoggedOut()
        const failure = await failToLogIn(page, { email: user1.email, password: `${user1.password}-not` })
        assert.equal(failure.message, LOG_IN_FAILED)
    })

    it(`As a user, log in doesn't reveal whether an account with that email exists.`, { tags: [ 'full-regression' ] }, async function() {
        const { page } = await openLoggedOut()
        const unknown = await failToLogIn(page, { email: userLib.uniqueEmail('nobody'), password: userLib.uniquePassword() })
        const known = await failToLogIn(page, { email: user1.email, password: userLib.uniquePassword() })
        assert.equal(unknown.message, LOG_IN_FAILED)
        assert.deepEqual(unknown, known, `Expected the same answer for an email with no account as for a wrong password.`)
    })

    it('As a user, my email is normalized before I am authenticated.', { tags: [ 'full-regression' ] }, async function() {
        const { page } = await openLoggedOut()
        const email = user1.email.toUpperCase()
        assert.notEqual(email, user1.email)

        await logIn(page, { email: email, password: user1.password })
        assert.match(await getAccountMenuButton(page).innerText(), new RegExp(user1.name))
    })

    it('As a user, I must supply a password when I supply an email.', { tags: [ 'full-regression' ] }, async function() {
        const { page } = await openLoggedOut()

        // No password: the form asks for one, and doesn't send it.
        await submitLogIn(page, { email: user1.email, password: '' })
        const passwordLocator = getLogInForm(page).getByRole('textbox', { name: 'Password', exact: true })
        assert.equal(await userLib.getFieldValidity(passwordLocator), 'invalid', `Expected the password to be required.`)
        assert.match(await userLib.getFieldDescription(passwordLocator), /Please enter a valid password\./)
        assert.equal(await getLogInError(page).count(), 0)
        assert.equal(await getAccountMenuButton(page).count(), 0, `Expected not to be logged in.`)

        // Only whitespace, as long as a password: the server refuses it.
        const failure = await failToLogIn(page, { email: user1.email, password: ' '.repeat(12) })
        assert.equal(failure.message, 'You must enter a password to login.')
    })

    it('As a banned user, I cannot log in.', { tags: [ 'full-regression' ] }, async function() {
        const { page } = await openLoggedOut({ label: 'user-banned' })
        const failure = await failToLogIn(page, getFixture('user-banned'))
        assert.equal(failure.message, LOG_IN_FAILED)
    })
})
