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
 * Create User: documentation/testing/test-cases/User/create/
 *
 * Registering, inviting and confirming an email, as far as each can go
 * without an inbox. The confirmation and invitation links are only ever
 * emailed, so where a case follows one, the test stops short of it, or a site
 * admin confirms the account in its place, and the case says so.
 *
 * The accounts the tests register and invite have Mailinator addresses like
 * the fixtures', and are deleted when the file is done, by a site admin.
 *
 * Each test is tagged with every suite it's in (see ../../lib/suites.js):
 * all of them 'full-regression', and the Smoke Test's cases 'smoke-test'
 * too.
 ******************************************************************************/

const { describe, it, before, after, afterEach } = require('node:test')
const assert = require('node:assert/strict')

const { loginAs } = require('../../../lib/authentication')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../lib/testUsers')
const { findUserByEmail, setUserStatus, deleteUserByEmail } = require('../../../lib/users')
const { getFixture } = require('../../../lib/fixtures')

const { startBrowser, stopBrowser, openAs, openLoggedOut, cleanUp } = require('../../lib/browser')
const { checkSuite } = require('../../lib/suites')
const {
    openPage, getAccountMenuButton, getLogInButton, submitLogIn, getLogInError,
    getNotifications, waitForNotification
} = require('../../lib/app')
const userLib = require('../../lib/users')

describe('Create User', function() {

    // API sessions, for setting up and cleaning up.
    let user1 = null
    let user2 = null
    let user3 = null
    let admin = null

    // The emails of the accounts the tests register or invite, to delete when
    // the file is done.
    const emails = []

    before(async function() {
        await startBrowser()

        await createSuiteUsers({
            'user1': { name: 'Test User1' },
            'user2': { name: 'Test User2' },
            'user3': { name: 'Test User3' },
            'user-site-admin': { name: 'Test User Site Admin', siteRole: 'admin' },
            'user-banned': { name: 'Test User Banned', status: 'banned' },
            'user-unconfirmed': { name: 'Test User Unconfirmed', status: 'unconfirmed' }
        })

        user1 = await loginAs('user1')
        user2 = await loginAs('user2')
        user3 = await loginAs('user3')
        admin = await loginAs('user-site-admin')
    })

    afterEach(async function(t) {
        await cleanUp(t)
        checkSuite(t)
    })

    after(async function() {
        await stopBrowser()

        if ( admin ) {
            for (const email of emails) {
                await deleteUserByEmail(admin.session, email)
            }
        }
        await deleteSuiteUsers()
    })

    /**
     * Make up an account to register, with an email the file will delete.
     *
     * @param {string} label    What the account is for: lower case letters,
     * digits and dashes.
     *
     * @returns {Object} `{ name, username, email, password, birthdate }`,
     * someone who's 30 today.
     */
    const newAccount = function(label) {
        const email = userLib.uniqueEmail(label)
        emails.push(email)
        return {
            name: `Test ${label.split('-').map((word) => word[0].toUpperCase() + word.slice(1)).join(' ')}`,
            username: userLib.uniqueUsername(label),
            email: email,
            password: userLib.uniquePassword(),
            birthdate: userLib.birthdateYearsAgo(30)
        }
    }

    /**
     * Make up an email to invite, which the file will delete.
     *
     * @param {string} label    As newAccount() takes it.
     *
     * @returns {string}
     */
    const newInvitation = function(label) {
        const email = userLib.uniqueEmail(label)
        emails.push(email)
        return email
    }

    describe('Registration', function() {

        it('As a new user, I can register an account.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
            const account = newAccount('john-doe')
            const { page } = await openLoggedOut({ label: 'john-doe' })

            await userLib.openRegistrationForm(page)
            await userLib.fillRegistrationForm(page, { ...account, password: 'too-short', confirmPassword: 'too-short' })

            // Too short a password: the form won't send it.
            await userLib.submitRegistrationForm(page)
            const passwordLocator = userLib.getRegistrationField(page, 'Password')
            assert.equal(await userLib.getFieldValidity(passwordLocator), 'invalid', `Expected the password to be invalid.`)
            assert.match(await userLib.getFieldDescription(passwordLocator), /at least 12 characters/)
            assert.equal(new URL(page.url()).pathname, '/register')

            // The right password, but no Date of Birth, which says they're
            // old enough: the form won't send that either.
            await passwordLocator.fill(account.password)
            await userLib.getRegistrationField(page, 'Confirm Password').fill(account.password)
            await userLib.getRegistrationField(page, 'Date of Birth').fill('')
            await userLib.submitRegistrationForm(page)
            const birthdateLocator = userLib.getRegistrationField(page, 'Date of Birth')
            assert.equal(await userLib.getFieldValidity(birthdateLocator), 'invalid', `Expected the Date of Birth to be required.`)
            assert.equal(await userLib.getFieldValidity(passwordLocator), 'valid', `Expected the password to be valid now.`)
            assert.equal(new URL(page.url()).pathname, '/register')

            // Filled in correctly, it's accepted, and the new user is asked to
            // confirm their email.
            await birthdateLocator.fill(account.birthdate)
            await userLib.submitRegistration(page)
            assert.equal(new URL(page.url()).pathname, '/email-confirmation')
            assert.equal(await page.getByText(`"${account.email}"`).count(), 1, `Expected the page to name the email to check.`)

            // In place of the confirmation email, a site admin confirms the
            // account. The new user is asked to accept the Terms of
            // Service...
            const registered = await findUserByEmail(admin.session, account.email)
            assert.equal(registered.status, 'unconfirmed')
            await setUserStatus(admin.session, registered.id, 'confirmed')

            await page.goto('/')
            await page.waitForURL((url) => url.pathname === '/accept-terms-of-service')
            await userLib.acceptTermsOfService(page)

            // ...shown the welcome notice, and let in.
            const noticeLocator = userLib.getWelcomeNotice(page)
            await noticeLocator.waitFor()
            await userLib.closeWelcomeNotice(page)
            assert.equal(await getAccountMenuButton(page).isVisible(), true)
            assert.match(await getAccountMenuButton(page).innerText(), new RegExp(account.name))
        })

        it('As a new user, I cannot register with a username that is already taken.', { tags: [ 'full-regression' ] }, async function() {
            const account = newAccount('jane-doe')
            const { page } = await openLoggedOut({ label: 'jane-doe' })

            // User2's username is taken.
            await userLib.openRegistrationForm(page)
            await userLib.fillRegistrationForm(page, { ...account, username: user2.user.username })
            await userLib.submitRegistrationForm(page)
            const errorLocator = userLib.getRegistrationError(page)
            await errorLocator.waitFor()
            assert.match(await errorLocator.innerText(), /username/i)
            assert.equal(new URL(page.url()).pathname, '/register')

            // Another is accepted.
            await userLib.getRegistrationField(page, 'Username').fill(account.username)
            await userLib.submitRegistration(page)
            assert.equal(new URL(page.url()).pathname, '/email-confirmation')
        })

        it('As a new user, I cannot register with a reserved username.', { tags: [ 'full-regression' ] }, async function() {
            const account = newAccount('reserved')
            const { page } = await openLoggedOut({ label: 'reserved' })

            // The form refuses it without asking the server.
            await userLib.openRegistrationForm(page)
            await userLib.fillRegistrationForm(page, { ...account, username: 'admin' })
            await userLib.submitRegistrationForm(page)
            const messageLocator = userLib.getRegistrationForm(page).getByText('That username is reserved.')
            await messageLocator.waitFor()
            assert.equal(new URL(page.url()).pathname, '/register')

            // Another is accepted.
            await userLib.getRegistrationField(page, 'Username').fill(account.username)
            await messageLocator.waitFor({ state: 'hidden' })
            await userLib.submitRegistration(page)
            assert.equal(new URL(page.url()).pathname, '/email-confirmation')
        })

        it(`As someone under 18, I can't register, and nothing is kept.`, { tags: [ 'full-regression' ] }, async function() {
            const account = newAccount('young-doe')
            const { page } = await openLoggedOut({ label: 'young-doe' })

            await userLib.openRegistrationForm(page)
            await userLib.fillRegistrationForm(page, { ...account, birthdate: userLib.birthdateYearsAgo(16) })
            await userLib.submitRegistrationForm(page)

            // They're told why, and that their data's gone...
            await page.waitForURL((url) => url.pathname === '/age-gate')
            await page.getByText('You must be at least 18 years of age to use Communities.', { exact: true }).waitFor()
            assert.equal(await page.getByText('Your data has been deleted.', { exact: false }).count(), 1)

            // ...so they can't log in...
            await submitLogIn(page, account)
            await getLogInError(page).waitFor()
            assert.equal((await getLogInError(page).innerText()).trim(), 'Login failed.')
            assert.equal(await getLogInButton(page).isVisible(), true)

            // ...and the email isn't taken: registering again, older, is
            // accepted.
            await userLib.register(page, account)
            assert.equal(new URL(page.url()).pathname, '/email-confirmation')
        })

        it(`As a banned user, I can't register again with my email.`, { tags: [ 'full-regression' ] }, async function() {
            const banned = getFixture('user-banned')
            const account = { ...newAccount('banned-again'), email: banned.email }
            const { page } = await openLoggedOut({ label: 'banned-again' })

            await userLib.openRegistrationForm(page)
            await userLib.fillRegistrationForm(page, account)
            await userLib.submitRegistrationForm(page)

            const errorLocator = userLib.getRegistrationError(page)
            await errorLocator.waitFor()
            assert.equal((await errorLocator.innerText()).trim(), 'You are banned.')
            assert.equal(new URL(page.url()).pathname, '/register')
        })
    })

    describe('Invitation', function() {

        it('As a user, I can invite someone by email and they can register from the invitation.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
            const email = newInvitation('james-smith')
            const { page } = await openAs('user1')

            await openPage(page, '/')
            await userLib.inviteByEmail(page, [ email ])

            // The invitation is listed with User1's invitations.
            assert.equal(await userLib.getInvitationBadge(page, email).count(), 1, `Expected the invitation to be listed.`)
        })

        it(`As a user, an invitation cannot be accepted from the inviting user's own session.`, { tags: [ 'full-regression' ] }, async function() {
            const email = newInvitation('jenny-smith')
            const inviter = await openAs('user2')

            await openPage(inviter.page, '/')
            await userLib.inviteByEmail(inviter.page, [ email ])
            assert.equal(await userLib.getInvitationBadge(inviter.page, email).count(), 1, `Expected the invitation to be listed for User2.`)

            // User1 sees nothing of it.
            const other = await openAs('user1')
            await userLib.openUserList(other.page, '/friends/requests', 'Requests')
            assert.equal(await userLib.getInvitationBadge(other.page, email).count(), 0, `Expected User1 not to see User2's invitation in Requests.`)
            await userLib.openUserList(other.page, '/friends/invited', 'Invitations')
            assert.equal(await userLib.getInvitationBadge(other.page, email).count(), 0, `Expected User1 not to see User2's invitation in Invitations.`)
        })

        it('As a user, inviting someone who already has an account sends them a friend request instead.', { tags: [ 'full-regression' ] }, async function() {
            const inviter = await openAs('user1')
            const invited = await openAs('user3')

            // inviteByEmail() fails with what the form says if it reports an
            // error.
            await openPage(inviter.page, '/')
            await userLib.inviteByEmail(inviter.page, [ user3.fixture.email ])

            // User3 is told, and has User1's request.
            const notificationLocator = getNotifications(invited.page, `${user1.fixture.name} sent you a friend request.`)
            await waitForNotification(invited.page, notificationLocator)
            assert.equal(await notificationLocator.count(), 1, `Expected one notification of User1's request.`)

            await userLib.openUserList(invited.page, '/friends/requests', 'Requests')
            const badgeLocator = userLib.getUserBadge(invited.page, user1.user)
            assert.equal(await badgeLocator.count(), 1, `Expected User1's request to be listed.`)
            assert.equal(await badgeLocator.getByRole('button', { name: 'Accept', exact: true }).count(), 1)
        })

        it(`As a user, the Invitations page shows the people I've invited.`, { tags: [ 'full-regression' ] }, async function() {
            const email = newInvitation('jill-smith')
            const { page } = await openAs('user1')

            await openPage(page, '/')
            await userLib.inviteByEmail(page, [ email ])

            // Listed under Invitations, with a Cancel button...
            const badgeLocator = userLib.getInvitationBadge(page, email)
            assert.equal(await badgeLocator.count(), 1, `Expected the invitation to be listed.`)
            assert.equal(await badgeLocator.getByRole('button', { name: 'Cancel', exact: true }).count(), 1)

            // ...and not under Requests.
            await userLib.openUserList(page, '/friends/requests', 'Requests')
            assert.equal(await userLib.getInvitationBadge(page, email).count(), 0, `Expected the invitation not to be listed as a request.`)
        })
    })

    describe('Email Confirmation', function() {

        it('As a user, I can logout from the email confirmation form.', { tags: [ 'full-regression' ] }, async function() {
            const account = newAccount('logout-doe')
            const { page } = await openLoggedOut({ label: 'logout-doe' })

            await userLib.register(page, account)
            await page.getByRole('button', { name: 'Logout', exact: true }).click()

            // Logged out, on the root page.
            await getLogInButton(page).waitFor()
            assert.equal(new URL(page.url()).pathname, '/')
            assert.equal(await getAccountMenuButton(page).count(), 0)
        })

        /**
         * Assert that the user on `page` is still unconfirmed: the app sends
         * them back to confirm their email, wherever they go.
         *
         * @param {Page} page
         *
         * @returns {Promise<void>}
         */
        const assertStillUnconfirmed = async function(page) {
            await page.goto('/')
            await page.waitForURL((url) => url.pathname === '/email-confirmation')
            await userLib.waitForEmailConfirmationPage(page)
            assert.equal(await userLib.getConfirmationErrorDialog(page).count(), 0)
        }

        it('As a user, I am shown an error when I follow a link with an invalid token.', { tags: [ 'full-regression' ] }, async function() {
            const { page } = await openAs('user-unconfirmed')

            await page.goto('/email-confirmation?token=not-a-token-anyone-was-sent')
            const dialogLocator = userLib.getConfirmationErrorDialog(page)
            await dialogLocator.waitFor()
            await dialogLocator.getByRole('button', { name: 'Continue', exact: true }).click()

            await assertStillUnconfirmed(page)
        })

        it('As a user, I am shown an error when I manually enter an invalid token.', { tags: [ 'full-regression' ] }, async function() {
            const { page } = await openAs('user-unconfirmed')

            await page.goto('/email-confirmation')
            await userLib.waitForEmailConfirmationPage(page)
            await userLib.enterConfirmationToken(page, 'not-a-token-anyone-was-sent')
            const dialogLocator = userLib.getConfirmationErrorDialog(page)
            await dialogLocator.waitFor()
            await dialogLocator.getByRole('button', { name: 'Continue', exact: true }).click()

            await assertStillUnconfirmed(page)
        })

        it('As a user, I am shown an error when I request a new confirmation while already confirmed.', { tags: [ 'full-regression' ] }, async function() {
            // Logged in, the app sends a confirmed user from the
            // confirmation page to their feed, so they ask for it logged out.
            const { page } = await openLoggedOut({ label: 'confirmed-resend' })

            await page.goto('/email-confirmation')
            await userLib.waitForEmailConfirmationPage(page)
            await userLib.requestNewConfirmationEmail(page, user1.fixture.email)

            const dialogLocator = userLib.getResendErrorDialog(page)
            await dialogLocator.waitFor()
            assert.match(await dialogLocator.innerText(), /You are already confirmed!/)
            assert.equal(await page.getByText('Confirmation email sent!').count(), 0)
        })
    })
})
