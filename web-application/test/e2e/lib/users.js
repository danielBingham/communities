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
 * Users in the browser: registering, confirming an email, logging in with
 * Multifactor Authentication, the account pages (the profile form, privacy,
 * preferences, notifications, Multifactor Authentication, email, password and
 * the Danger Zone), profiles, lists of users, invitations, and the admin user
 * list.
 *
 * The get...() functions return a Locator (or, where they say so, a value
 * read from the page) and do nothing to the page; the rest are actions.
 ******************************************************************************/

const config = require('./config')
const { getAccountMenuButton, getLogInButton, getErrorDialog, submitLogIn } = require('./app')
const { eventually, checkListsLoaded, waitForPageToCatchUp } = require('./wait')

const { currentToken } = require('../../lib/multifactor')

// The accounts the tests make get their emails, usernames, passwords and
// dates of birth from the shared library, which the integration tests use
// too. They're exported from here as well, with the rest of the browser's
// user helpers.
const {
    uniqueEmail,
    uniqueUsername,
    uniquePassword,
    birthdateYearsAgo
} = require('../../lib/users')

// ============================================================================
// Forms
// ============================================================================

/**
 * Get what a field's description says, as a screen reader reads it after its
 * label: its explanation, and then, if it's invalid, the error. A value, read
 * from the page.
 *
 * @param {Locator} fieldLocator
 *
 * @returns {Promise<string>}
 */
const getFieldDescription = async function(fieldLocator) {
    return await fieldLocator.evaluate((field) => {
        const ids = (field.getAttribute('aria-describedby') ?? '').split(/\s+/).filter((id) => id.length > 0)
        return ids.map((id) => document.getElementById(id)?.innerText ?? '').join(' ')
    })
}

/**
 * Get whether a field says its value is 'valid' or 'invalid'. A value, read
 * from the page.
 *
 * @param {Locator} fieldLocator
 *
 * @returns {Promise<string>}
 */
const getFieldValidity = async function(fieldLocator) {
    return await fieldLocator.getAttribute('aria-invalid') === 'true' ? 'invalid' : 'valid'
}

/**
 * Wait for a PATCH to /user/:id, the request every account page saves its
 * changes with, and fail with what the server said if it was refused.
 *
 * @param {Page} page
 *
 * @returns {Promise<Response>} A promise to await after the action that
 * makes the request.
 */
const waitForUserPatch = function(page) {
    return page.waitForResponse((response) => response.request().method() === 'PATCH'
        && /\/user\/[^/]+$/.test(new URL(response.url()).pathname)
    ).then(async (response) => {
        if ( ! response.ok() ) {
            throw new Error(`Saving the change failed: ${response.status()} ${await response.text()}`)
        }
        await waitForPageToCatchUp(page, response)
        return response
    })
}

// ============================================================================
// Registering
// ============================================================================

/**
 * Get the registration form. Found by class: it has no name of its own, and
 * the page's header has a "Sign Up" button of its own.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getRegistrationForm = function(page) {
    return page.locator('.registration-form form')
}

/**
 * Open the registration form.
 *
 * @param {Page} page A window that isn't logged in.
 *
 * @returns {Promise<void>}
 */
const openRegistrationForm = async function(page) {
    await page.goto('/register')
    await getRegistrationForm(page).getByRole('button', { name: 'Sign Up', exact: true }).waitFor()
}

/**
 * Get one of the registration form's fields, by its label: 'Full Name',
 * 'Username', 'Email', 'Password', 'Confirm Password' or 'Date of Birth'.
 *
 * @param {Page} page
 * @param {string} label
 *
 * @returns {Locator}
 */
const getRegistrationField = function(page, label) {
    return getRegistrationForm(page).getByLabel(label, { exact: true })
}

/**
 * Fill in the registration form with `account`, a field at a time, as a
 * person does. Any field `account` leaves out is left empty. The form fills
 * in a username from the name, so the username comes after it.
 *
 * @param {Page} page
 * @param {Object} account  `{ name, username, email, password,
 * confirmPassword, birthdate }`. `confirmPassword` is `password`, unless
 * it's given.
 *
 * @returns {Promise<void>}
 */
const fillRegistrationForm = async function(page, account) {
    const confirmPassword = account.confirmPassword ?? account.password
    const fields = [
        [ 'Full Name', account.name ],
        [ 'Username', account.username ],
        [ 'Email', account.email ],
        [ 'Password', account.password ],
        [ 'Confirm Password', confirmPassword ],
        [ 'Date of Birth', account.birthdate ]
    ]
    for (const [ label, value ] of fields) {
        if ( value !== undefined ) {
            await getRegistrationField(page, label).fill(value)
        }
    }
}

/**
 * Get what the registration form says when the server refuses an account:
 * that its username is taken, or that its email is banned. Found by class:
 * it's a plain block of the form, with no role.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getRegistrationError = function(page) {
    return page.locator('.registration-form .base-error .error')
}

/**
 * Submit the registration form, without waiting to see what happens.
 *
 * @param {Page} page
 *
 * @returns {Promise<void>}
 */
const submitRegistrationForm = async function(page) {
    await getRegistrationForm(page).getByRole('button', { name: 'Sign Up', exact: true }).click()
}

/**
 * Submit the registration form, and wait for the account to be made: the
 * page asks the new user to confirm their email. If the server refuses the
 * account, the form says why, and this throws with what it said.
 *
 * @param {Page} page
 *
 * @returns {Promise<void>}
 */
const submitRegistration = async function(page) {
    const errorLocator = getRegistrationError(page)
    await submitRegistrationForm(page)

    await Promise.race([
        page.waitForURL((url) => url.pathname === '/email-confirmation'),
        errorLocator.waitFor().then(async () => {
            throw new Error(`The registration wasn't accepted. The form says: "${await errorLocator.innerText()}"`)
        })
    ])
    await waitForEmailConfirmationPage(page)
}

/**
 * Register `account` through the registration form, and wait for the page to
 * ask the new user to confirm their email.
 *
 * @param {Page} page A window that isn't logged in.
 * @param {Object} account As fillRegistrationForm() takes it.
 *
 * @returns {Promise<void>}
 */
const register = async function(page, account) {
    await openRegistrationForm(page)
    await fillRegistrationForm(page, account)
    await submitRegistration(page)
}

// ============================================================================
// Confirming an email
// ============================================================================

/**
 * Wait for the page that asks the user to confirm their email to load.
 *
 * @param {Page} page
 *
 * @returns {Promise<void>}
 */
const waitForEmailConfirmationPage = async function(page) {
    await page.getByRole('button', { name: 'Confirm Email', exact: true }).waitFor()
}

/**
 * Get the field that takes the token from the confirmation email. Found by
 * its name: it has no label.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getConfirmationTokenField = function(page) {
    return page.locator('.email-confirmation-form input[name="token"]')
}

/**
 * Get the dialog the page shows when a token isn't accepted: 'Attempt to
 * confirm email failed.', with what the server said.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getConfirmationErrorDialog = function(page) {
    return getErrorDialog(page, 'Attempt to confirm email')
}

/**
 * Enter `token` in the confirmation page's field and click "Confirm Email".
 *
 * @param {Page} page
 * @param {string} token
 *
 * @returns {Promise<void>}
 */
const enterConfirmationToken = async function(page, token) {
    await getConfirmationTokenField(page).fill(token)
    await page.getByRole('button', { name: 'Confirm Email', exact: true }).click()
}

/**
 * Get the dialog the confirmation page shows when asking for a new
 * confirmation email fails: 'Attempt to send new token failed.', with what
 * the server said.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getResendErrorDialog = function(page) {
    return getErrorDialog(page, 'Attempt to send new token')
}

/**
 * Click the confirmation page's "Resend" button. When nobody is logged in,
 * the page asks for the email to send it to: this enters `email` there and
 * sends it.
 *
 * @param {Page} page
 * @param {string} [email]  For a window that isn't logged in.
 *
 * @returns {Promise<void>}
 */
const requestNewConfirmationEmail = async function(page, email) {
    await page.getByRole('button', { name: 'Resend', exact: true }).click()

    if ( email !== undefined ) {
        // The dialog's field has no label: it's the dialog's one text box.
        const dialogLocator = page.getByRole('dialog').filter({ hasText: 'Please enter the email you registered with' })
        await dialogLocator.getByRole('textbox').fill(email)
        await dialogLocator.getByRole('button', { name: 'Resend', exact: true }).click()
    }
}

// ============================================================================
// Logging in with Multifactor Authentication
// ============================================================================

/**
 * Get the field that takes the six digit code from an authenticator app: on
 * the page that finishes logging in, and on the page that sets Multifactor
 * Authentication up.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getMultifactorCodeField = function(page) {
    return page.getByLabel('Enter Your 6 Digit Code', { exact: true })
}

/**
 * Get the alert the log in's Multifactor Authentication page shows when a
 * code or recovery code isn't accepted.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getMultifactorLogInError = function(page) {
    return page.getByRole('alert').filter({ hasText: 'Authentication failed.' })
}

/**
 * Get the alert the log in's Multifactor Authentication page shows when
 * there have been too many wrong codes, and the server won't check another
 * for a while.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getMultifactorLimitError = function(page) {
    return page.getByRole('alert').filter({ hasText: 'Too many attempts.' })
}

/**
 * Get the field that takes a recovery code, on the log in's Multifactor
 * Authentication page once it's switched to entering one.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getRecoveryCodeField = function(page) {
    return page.getByLabel('Enter Your Recovery Code', { exact: true })
}

/**
 * Wait for the server to answer the code or recovery code entered on the log
 * in's Multifactor Authentication page.
 *
 * @param {Page} page
 *
 * @returns {Promise<Object>} A promise to await after the action that enters
 * it, of `{ status, errorType }`. `errorType` is null when it was accepted.
 */
const waitForVerification = function(page) {
    return page.waitForResponse((response) => response.request().method() === 'PATCH'
        && new URL(response.url()).pathname.endsWith('/authentication')
    ).then(async (response) => {
        if ( response.ok() ) {
            return { status: response.status(), errorType: null }
        }

        const body = await response.json()
        return { status: response.status(), errorType: body.error.type }
    })
}

/**
 * On the log in's Multifactor Authentication page, enter `code` and click
 * "Confirm", without waiting to see whether it's accepted.
 *
 * @param {Page} page
 * @param {string} code
 *
 * @returns {Promise<void>}
 */
const submitMultifactorCode = async function(page, code) {
    await getMultifactorCodeField(page).fill(code)
    await page.getByRole('button', { name: 'Confirm', exact: true }).click()
}

/**
 * On the log in's Multifactor Authentication page, switch from entering a
 * code to entering a recovery code.
 *
 * @param {Page} page
 *
 * @returns {Promise<void>}
 */
const switchToRecoveryCode = async function(page) {
    await page.getByRole('link', { name: 'recovery code', exact: true }).click()
    await getRecoveryCodeField(page).waitFor()
}

/**
 * On the log in's Multifactor Authentication page, switch back from entering
 * a recovery code to entering a code.
 *
 * @param {Page} page
 *
 * @returns {Promise<void>}
 */
const switchToMultifactorCode = async function(page) {
    await page.getByRole('link', { name: 'MFA token', exact: true }).click()
    await getMultifactorCodeField(page).waitFor()
}

/**
 * On the log in's Multifactor Authentication page, already switched to
 * entering a recovery code, enter `code` and click "Confirm", without waiting
 * to see whether it's accepted.
 *
 * @param {Page} page
 * @param {string} code
 *
 * @returns {Promise<void>}
 */
const enterRecoveryCode = async function(page, code) {
    await getRecoveryCodeField(page).fill(code)
    await page.getByRole('button', { name: 'Confirm', exact: true }).click()
}

/**
 * On the log in's Multifactor Authentication page, switch to entering a
 * recovery code, enter `code` and click "Confirm", without waiting to see
 * whether it's accepted.
 *
 * @param {Page} page
 * @param {string} code
 *
 * @returns {Promise<void>}
 */
const submitRecoveryCode = async function(page, code) {
    await switchToRecoveryCode(page)
    await enterRecoveryCode(page, code)
}

/**
 * Log in through the login page as an account with Multifactor
 * Authentication enabled, with the code an authenticator app would show for
 * `secret`, and wait to be logged in.
 *
 * @param {Page} page
 * @param {Object} credentials `{ email, password }`
 * @param {string} secret   The account's TOTP secret.
 *
 * @returns {Promise<void>}
 */
const logInWithMultifactor = async function(page, credentials, secret) {
    await submitLogIn(page, credentials)
    await getMultifactorCodeField(page).waitFor()
    await submitMultifactorCode(page, await currentToken(secret))
    await getAccountMenuButton(page).waitFor()
}

// ============================================================================
// The account pages
// ============================================================================

// The account pages the account menu opens, where each one is, and what
// shows once it's loaded.
const ACCOUNT_PAGES = {
    'Edit Profile': {
        path: '/account/profile',
        ready: (page) => page.getByLabel('Name', { exact: true })
    },
    'Change Email': {
        path: '/account/security/change-email',
        ready: (page) => page.getByLabel('New Email', { exact: true })
    },
    'Change Password': {
        path: '/account/security/change-password',
        ready: (page) => page.getByLabel('New Password', { exact: true })
    },
    'Multifactor Authentication': {
        path: '/account/security/setup-multifactor',
        ready: (page) => page.getByRole('button', { name: /^(Setup|Disable) Multifactor Authentication$/ })
            .or(page.getByRole('heading', { name: 'Configure Your MFA Device' }))
    },
    'Preferences': {
        path: '/account/preferences',
        ready: (page) => page.getByRole('switch', { name: 'Info', exact: true })
    },
    'Privacy': {
        path: '/account/privacy',
        ready: (page) => page.getByRole('button', { name: /^Privacy: / }).first()
    },
    'Notifications': {
        path: '/account/notifications',
        ready: (page) => page.getByRole('switch', { name: 'Email', exact: true }).first()
    },
    'Danger Zone': {
        path: '/account/danger-zone',
        ready: (page) => page.getByRole('button', { name: 'Delete My Account', exact: true })
    },
    'Admin': {
        path: '/admin',
        ready: (page) => page.getByRole('link', { name: 'Users', exact: true })
    }
}

/**
 * Open one of the account pages from the header's account menu, as a person
 * does, and wait for it to load: 'Edit Profile', 'Change Email', 'Change
 * Password', 'Multifactor Authentication', 'Preferences', 'Privacy',
 * 'Notifications', 'Danger Zone' or 'Admin'.
 *
 * @param {Page} page   A window on any page of the app, logged in.
 * @param {string} name The menu's item.
 *
 * @returns {Promise<void>}
 */
const openAccountPage = async function(page, name) {
    const accountPage = ACCOUNT_PAGES[name]
    if ( accountPage === undefined ) {
        throw new Error(`There's no account page '${name}': it's one of ${Object.keys(ACCOUNT_PAGES).join(', ')}.`)
    }

    await getAccountMenuButton(page).click()
    await page.getByRole('menuitem', { name: name, exact: true }).click()
    await page.waitForURL((url) => url.pathname === accountPage.path)
    await accountPage.ready(page).first().waitFor()
}

// ============================================================================
// Edit Profile
// ============================================================================

/**
 * Get the Edit Profile form's "Name" field.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getNameField = function(page) {
    return page.getByLabel('Name', { exact: true })
}

/**
 * Get the Edit Profile form's "About You" field.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getAboutField = function(page) {
    return page.getByLabel('About You', { exact: true })
}

/**
 * Submit the Edit Profile form, and wait for it to go to the user's profile,
 * which it does once it's saved. With an image attached, the form first
 * crops it, and the image is processed again. If the server refuses the
 * change, the form says so, and this throws with what it said.
 *
 * @param {Page} page
 * @param {Object} user The user whose profile it is: `{ username }`.
 *
 * @returns {Promise<void>}
 */
const submitProfileForm = async function(page, user) {
    // Found by class: the form's result is a plain block, with no role.
    const failedLocator = page.locator('.user-profile-edit-form .request-failure')
    await page.getByRole('button', { name: 'Submit', exact: true }).click()

    await Promise.race([
        page.waitForURL((url) => url.pathname === `/${user.username}`, { timeout: config.MEDIA_TIMEOUT }),
        failedLocator.waitFor({ timeout: config.MEDIA_TIMEOUT }).then(async () => {
            throw new Error(`The profile wasn't saved. The form says: "${await failedLocator.innerText()}"`)
        })
    ])
}

// ============================================================================
// Profiles
// ============================================================================

/**
 * Get a user's profile beside their page: their image, name, username,
 * mutual friends, friend and block buttons and "About You". Found by the
 * user's id, which it carries: it has no name of its own.
 *
 * @param {Page} page
 * @param {Object} user `{ id }`
 *
 * @returns {Locator}
 */
const getProfile = function(page, user) {
    return page.locator(`article.user-view[id="${user.id}"]`)
}

/**
 * Get the name a profile shows. Found by class: the profile's details are
 * plain blocks, with no roles.
 *
 * @param {Locator} profileLocator From getProfile().
 *
 * @returns {Locator}
 */
const getProfileName = function(profileLocator) {
    return profileLocator.locator('.user-view__name')
}

/**
 * Get the "About You" a profile shows. Found by class, like
 * getProfileName().
 *
 * @param {Locator} profileLocator From getProfile().
 *
 * @returns {Locator}
 */
const getProfileAbout = function(profileLocator) {
    return profileLocator.locator('.user-view__about')
}

/**
 * Get the profile image a profile shows, when the user has one. Without
 * one, the profile shows a default icon, which isn't an image.
 *
 * @param {Locator} profileLocator From getProfile().
 *
 * @returns {Locator}
 */
const getProfileImage = function(profileLocator) {
    return profileLocator.locator('.profile-image').getByRole('img')
}

/**
 * Get the link a profile shows to the mutual friends the viewer has with the
 * user, when the user lets them see them: '1 mutual friend', '2 mutual
 * friends'.
 *
 * @param {Locator} profileLocator From getProfile().
 *
 * @returns {Locator}
 */
const getMutualFriendsLink = function(profileLocator) {
    return profileLocator.getByRole('link', { name: /^\d+ mutual friends?$/ })
}

/**
 * Get the error a page shows when what it's for doesn't exist, or the user
 * can't see it.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getNotFoundError = function(page) {
    return page.getByRole('heading', { name: '404 Error: Not Found', exact: true })
}

/**
 * Open a user's profile by its address, and wait for it to load: either the
 * profile, or the error saying there's no such user.
 *
 * @param {Page} page
 * @param {Object} user `{ id, username }`
 *
 * @returns {Promise<void>}
 */
const openProfile = async function(page, user) {
    await page.goto(`/${user.username}`)
    await getProfile(page, user).or(getNotFoundError(page)).first().waitFor()
}

// ============================================================================
// Lists of users
//
// The Discover Friends page lists People; Friends lists Friends, Requests and
// Invitations; a profile's Friends tab lists Friends. Each says how many it
// has above it: '0 People', '1 to 3 of 3 People'.
// ============================================================================

/**
 * Get the header that says how many users a list has.
 *
 * @param {Page} page
 * @param {string} descriptor   What the list holds: 'People', 'Friends',
 * 'Requests' or 'Invitations'.
 *
 * @returns {Locator}
 */
const getUserListCount = function(page, descriptor) {
    return page.getByText(new RegExp(`^(0 ${descriptor}|\\d+ to \\d+ of \\d+ ${descriptor})$`))
}

/**
 * Get how many users a list says it has in all, across its pages. A value,
 * read from the page.
 *
 * @param {Page} page
 * @param {string} descriptor   As getUserListCount() takes it.
 *
 * @returns {Promise<number>}
 */
const getUserListTotal = async function(page, descriptor) {
    const text = await getUserListCount(page, descriptor).innerText()
    const match = /of (\d+)/.exec(text)
    return match === null ? 0 : Number(match[1])
}

/**
 * Get a user's badge in the list in `scope`, found by the link to their
 * profile. Found by class: a badge is a plain block of the list, with no
 * role or name.
 *
 * @param {Page|Locator} scope
 * @param {Object} user `{ username }`
 *
 * @returns {Locator}
 */
const getUserBadge = function(scope, user) {
    const page = typeof scope.page === 'function' ? scope.page() : scope
    return scope.locator('.user-badge').filter({ has: page.locator(`a[href="/${user.username}"]`) })
}

/**
 * Get the badge of someone who's been invited and hasn't registered, in the
 * list in `scope`. They have no profile yet, so their badge shows their
 * email instead of a link. Found by class, like getUserBadge().
 *
 * @param {Page|Locator} scope
 * @param {string} email
 *
 * @returns {Locator}
 */
const getInvitationBadge = function(scope, email) {
    return scope.locator('.user-badge').filter({ hasText: email })
}

/**
 * Get the names on the badges of the list on the page, in the order it shows
 * them. A value, read from the page.
 *
 * @param {Page} page
 *
 * @returns {Promise<string[]>}
 */
const getUserBadgeNames = async function(page) {
    // By class, as getUserBadge() finds the badges.
    const names = await page.locator('.user-badge .user-badge__name').allInnerTexts()
    return names.map((name) => name.trim())
}

/**
 * Wait for the page to fetch a list of users whose query `matches`: the
 * Discover Friends page's people (GET /users) or a list of friends
 * (GET /user/:id/relationships). Fails with what the server said if it
 * couldn't.
 *
 * @param {Page} page
 * @param {Function} [matches]  Given the request's query (URLSearchParams),
 * whether it's the one to wait for. Any, by default.
 *
 * @returns {Promise<Response>} A promise to await after the action that
 * makes the request.
 */
const waitForUserListQuery = function(page, matches = () => true) {
    return page.waitForResponse((response) => {
        const url = new URL(response.url())
        const isList = url.pathname.endsWith('/users') || /\/user\/[^/]+\/relationships$/.test(url.pathname)
        return response.request().method() === 'GET' && isList && matches(url.searchParams)
    }).then(async (response) => {
        if ( ! response.ok() ) {
            throw new Error(`Fetching the list of users failed: ${response.status()} ${await response.text()}`)
        }
        return response
    })
}

/**
 * Wait for the list on the page to show the users its header counts on this
 * page. Wait for the list's request first (waitForUserListQuery()): until it's
 * made, the list on the page is the old one.
 *
 * @param {Page} page
 * @param {string} descriptor   As getUserListCount() takes it.
 *
 * @returns {Promise<void>}
 */
const waitForUserList = async function(page, descriptor) {
    const headerLocator = getUserListCount(page, descriptor)
    await headerLocator.waitFor()
    await eventually(async () => {
        await checkListsLoaded(page)
        const range = /^(\d+) to (\d+)/.exec(await headerLocator.innerText())
        const expected = range === null ? 0 : Number(range[2]) - Number(range[1]) + 1
        // By class, as getUserBadge() finds them.
        const shown = await page.locator('.user-badge').count()
        if ( shown !== expected ) {
            throw new Error(`The list shows ${shown} of the ${expected} users its header counts.`)
        }
    })
}

/**
 * Open a list of users at `path`, and wait for it to load: '/friends/find'
 * (Discover Friends, 'People'), '/friends' ('Friends'), '/friends/requests'
 * ('Requests'), '/friends/invited' ('Invitations'), or a profile's
 * '/<username>/friends' ('Friends').
 *
 * @param {Page} page
 * @param {string} path
 * @param {string} descriptor   What the list holds, as getUserListCount()
 * takes it.
 *
 * @returns {Promise<void>}
 */
const openUserList = async function(page, path, descriptor) {
    const loaded = waitForUserListQuery(page)
    await page.goto(path)
    await loaded
    await waitForUserList(page, descriptor)
}

/**
 * Search the list of users on the page for `text`, and wait for it to show
 * what it finds: the users whose names are like it.
 *
 * @param {Page} page
 * @param {string} descriptor   What the list holds, as getUserListCount()
 * takes it.
 * @param {string} text
 *
 * @returns {Promise<void>}
 */
const searchUserList = async function(page, descriptor, text) {
    // The Discover Friends page searches users by name; the lists of friends
    // search the other user in each relationship.
    const parameter = descriptor === 'People' ? 'name' : 'user[name]'
    const searched = waitForUserListQuery(page, (query) => query.get(parameter) === text)
    await page.getByRole('searchbox', { name: `Search ${descriptor}`, exact: true }).fill(text)
    await searched
    await waitForUserList(page, descriptor)
}

/**
 * Get what a profile's Friends tab says instead of the user's friends, to
 * someone they don't let see them.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getFriendsHiddenMessage = function(page) {
    return page.getByText(`You don't have permission to view their friends.`, { exact: true })
}

/**
 * Open a user's Friends tab, from their profile's address, and wait for it to
 * load: either their friends, or the message saying you can't see them.
 *
 * @param {Page} page
 * @param {Object} user `{ username }`
 *
 * @returns {Promise<void>}
 */
const openProfileFriends = async function(page, user) {
    const loaded = page.waitForResponse((response) => response.request().method() === 'GET'
        && /\/user\/[^/]+\/relationships$/.test(new URL(response.url()).pathname))
    await page.goto(`/${user.username}/friends`)
    const response = await loaded

    // Go by the server's answer, not by what the page shows first: until it
    // has the answer, it shows '0 Friends' either way.
    if ( response.status() === 403 ) {
        await getFriendsHiddenMessage(page).waitFor()
    } else if ( response.ok() ) {
        await waitForUserList(page, 'Friends')
    } else {
        throw new Error(`Fetching the user's friends failed: ${response.status()} ${await response.text()}`)
    }
}

// ============================================================================
// Invitations
// ============================================================================

/**
 * Invite `emails` from the Friends page's "Invite" form, as a person does,
 * and wait for the invitations to be sent: the form goes to the list of
 * invitations, which this waits for too. If the server refuses any, the form
 * says so, and this throws with what it said.
 *
 * @param {Page} page   A window of the user who invites them.
 * @param {string[]} emails
 *
 * @returns {Promise<void>}
 */
const inviteByEmail = async function(page, emails) {
    await page.goto('/friends/invite')

    // The form's one field has no label; it's found by what it asks for.
    const fieldLocator = page.getByPlaceholder(/^Enter a comma separated list of email addresses/)
    await fieldLocator.fill(emails.join(', '))

    const errorLocator = getErrorDialog(page, 'Some invitations')
    const sent = page.waitForResponse((response) => response.request().method() === 'POST'
        && new URL(response.url()).pathname.endsWith('/users'))

    // The list of invitations the form goes to says it has '0 Invitations'
    // until its request comes back. (Caught here, so it doesn't go unhandled
    // if the invitations fail; it's still awaited below when they don't.)
    const listed = waitForUserListQuery(page, (query) => query.get('user[status]') === 'invited')
    listed.catch(() => {})

    await page.getByRole('button', { name: 'Invite Friends', exact: true }).click()
    await sent

    await Promise.race([
        page.waitForURL((url) => url.pathname === '/friends/invited'),
        errorLocator.waitFor().then(async () => {
            throw new Error(`The invitations weren't all sent. The form says: "${await errorLocator.innerText()}"`)
        })
    ])
    await listed
    await waitForUserList(page, 'Invitations')
}

// ============================================================================
// Privacy, Preferences and Notifications
// ============================================================================

/**
 * Get one of the Privacy page's controls, by its label: 'Who can see your
 * friends?' or 'Who can see your mutual friends?'. Found by class, filtered
 * by its label: a control and its label are plain blocks, with no role.
 *
 * @param {Page} page
 * @param {string} label
 *
 * @returns {Locator}
 */
const getPrivacyControl = function(page, label) {
    return page.locator('.privacy-control').filter({ hasText: label })
}

/**
 * Get the button that opens a Privacy control's menu. Its name is the
 * setting it's showing: 'Privacy: Just You', 'Privacy: Anyone', ...
 *
 * @param {Locator} controlLocator From getPrivacyControl().
 *
 * @returns {Locator}
 */
const getPrivacyButton = function(controlLocator) {
    return controlLocator.getByRole('button', { name: /^Privacy: / })
}

/**
 * Choose `option` for the Privacy control labelled `label`, and wait for it
 * to be saved: 'Just You', 'Friends', 'Friends of Friends' or 'Anyone'.
 *
 * @param {Page} page   A window on the Privacy page.
 * @param {string} label
 * @param {string} option
 *
 * @returns {Promise<void>}
 */
const choosePrivacy = async function(page, label, option) {
    const controlLocator = getPrivacyControl(page, label)
    await getPrivacyButton(controlLocator).click()

    const saved = waitForUserPatch(page)
    await controlLocator.getByRole('menuitem', { name: option, exact: true }).click()
    await saved
    await controlLocator.getByRole('button', { name: `Privacy: ${option}`, exact: true }).waitFor()
}

/**
 * Get whether a switch is 'on' or 'off'. A value, read from the page.
 *
 * @param {Locator} switchLocator
 *
 * @returns {Promise<string>}
 */
const getSwitchState = async function(switchLocator) {
    return await switchLocator.getAttribute('aria-checked') === 'true' ? 'on' : 'off'
}

/**
 * Flip a switch on one of the account pages, and wait for the change to be
 * saved and the switch to show it.
 *
 * @param {Locator} switchLocator
 *
 * @returns {Promise<void>}
 */
const flipSwitch = async function(switchLocator) {
    const page = switchLocator.page()
    const before = await getSwitchState(switchLocator)

    const saved = waitForUserPatch(page)
    await switchLocator.click()
    await saved
    await eventually(async () => {
        if ( await getSwitchState(switchLocator) === before ) {
            throw new Error(`The switch is still ${before}.`)
        }
    })
}

/**
 * Get one of the Notifications page's settings, by its label: 'All
 * Notifications', 'Comments on Subscribed Posts', 'Mentions in Comments',
 * ... Found by class, filtered by its label: a setting is a plain block,
 * with no role.
 *
 * @param {Page} page
 * @param {string} label
 *
 * @returns {Locator}
 */
const getNotificationSetting = function(page, label) {
    return page.locator('.notification-setting').filter({
        has: page.locator('.notification-setting__label').getByText(label, { exact: true })
    })
}

/**
 * Get one of a notification setting's switches: 'Silence', 'Desktop',
 * 'Mobile' or 'Email'.
 *
 * @param {Locator} settingLocator From getNotificationSetting().
 * @param {string} name
 *
 * @returns {Locator}
 */
const getNotificationSwitch = function(settingLocator, name) {
    return settingLocator.getByRole('switch', { name: name, exact: true })
}

/**
 * Get whether `name`'s switch is 'on' or 'off' for each setting on the
 * Notifications page, by the setting's label. A value, read from the page.
 *
 * @param {Page} page   A window on the Notifications page.
 * @param {string} name 'Silence', 'Desktop', 'Mobile' or 'Email'.
 *
 * @returns {Promise<Object>} `{ 'All Notifications': 'on', ... }`
 */
const getNotificationSwitchStates = async function(page, name) {
    const states = {}
    // By class, as getNotificationSetting() finds them.
    const labels = await page.locator('.notification-setting .notification-setting__label').allInnerTexts()
    for (const label of labels) {
        states[label.trim()] = await getSwitchState(getNotificationSwitch(getNotificationSetting(page, label.trim()), name))
    }
    return states
}

/**
 * Every notification type the Notifications page sets, as the user's
 * settings key them, so a test can set them all up through the API.
 */
const NOTIFICATION_TYPES = [
    'Group:update:title:changed:member',
    'GroupMember:create:status:pending-invited:member',
    'GroupMember:create:status:pending-requested:moderator',
    'GroupMember:update:status:pending-requested-member:member',
    'GroupMember:update:role:moderator:member',
    'GroupMember:update:role:admin:member',
    'GroupModeration:create:post:moderator',
    'GroupModeration:create:comment:moderator',
    'GroupModeration:update:post:status:rejected:author',
    'GroupModeration:update:comment:status:rejected:author',
    'GroupModeration:update:post:status:approved:author',
    'Post:create:mention',
    'Post:create:type:group:subscriber',
    'PostComment:create:author',
    'PostComment:create:subscriber',
    'PostComment:create:mention',
    'SiteModeration:update:post:status:rejected:author',
    'SiteModeration:update:comment:status:rejected:author',
    'UserRelationship:create:relation',
    'UserRelationship:update:user'
]

/**
 * The notification settings that send every notification on every channel
 * that's on in `channels`, and none on the rest: a user's
 * `settings.notifications`.
 *
 * @param {Object} channels `{ web, email, desktop, mobile }`, each true or
 * false.
 *
 * @returns {Object}
 */
const notificationSettings = function(channels) {
    const settings = {}
    for (const type of NOTIFICATION_TYPES) {
        settings[type] = {
            web: channels.web,
            email: channels.email,
            desktop: channels.desktop,
            mobile: channels.mobile
        }
    }
    return settings
}

// ============================================================================
// Desktop notifications
//
// The app shows a desktop notification with the browser's Notification API,
// when a notification reaches an open window over the WebSocket. The windows
// are allowed to show them (see browser.js), so a test records each one the
// app makes, and reads them back.
// ============================================================================

/**
 * Record every desktop notification the app makes in `context`'s windows,
 * from the next page they load: its title and body, and the notification
 * itself, for clickDesktopNotification().
 *
 * The app only makes one when `Notification.permission` is 'granted'.
 * Headless Chromium says 'denied' there whatever the window's been allowed,
 * though the Permissions API gets it right, so the recording Notification
 * says what the Permissions API does.
 *
 * @param {BrowserContext} context
 *
 * @returns {Promise<void>}
 */
const recordDesktopNotifications = async function(context) {
    await context.addInitScript(() => {
        const BrowserNotification = window.Notification
        if ( BrowserNotification === undefined ) {
            return
        }

        window.recordedDesktopNotifications = []

        let permission = BrowserNotification.permission
        navigator.permissions.query({ name: 'notifications' })
            .then((status) => { permission = status.state === 'prompt' ? 'default' : status.state })
            .catch(() => {})

        // The browser's Notification, which also records itself.
        class RecordedNotification extends BrowserNotification {
            static get permission() {
                return permission
            }

            constructor(title, options) {
                super(title, options)
                window.recordedDesktopNotifications.push({ title: title, body: options?.body ?? '', notification: this })
            }
        }
        window.Notification = RecordedNotification
    })
}

/**
 * Get the bodies of the desktop notifications the app has made on `page`
 * since it loaded, oldest first: what each says happened. A value, read from
 * the page. Needs recordDesktopNotifications() on its window.
 *
 * @param {Page} page
 *
 * @returns {Promise<string[]>}
 */
const getDesktopNotifications = async function(page) {
    const bodies = await page.evaluate(() => window.recordedDesktopNotifications?.map((recorded) => recorded.body))
    if ( bodies === undefined ) {
        throw new Error(`The window isn't recording desktop notifications: call recordDesktopNotifications() before it loads the page.`)
    }
    return bodies
}

/**
 * Click the desktop notification the app made on `page` whose body is `body`,
 * from getDesktopNotifications(). The operating system shows desktop
 * notifications, out of the browser's reach, so this tells the app it was
 * clicked, as the browser would. It doesn't bring the window to the front,
 * which is up to the browser.
 *
 * @param {Page} page
 * @param {string} body
 *
 * @returns {Promise<void>}
 */
const clickDesktopNotification = async function(page, body) {
    await page.evaluate((clickedBody) => {
        const clicked = window.recordedDesktopNotifications.find((recorded) => recorded.body === clickedBody)
        if ( clicked === undefined ) {
            throw new Error(`The app hasn't shown a desktop notification saying '${clickedBody}'.`)
        }
        clicked.notification.dispatchEvent(new Event('click'))
    }, body)
}

// ============================================================================
// Multifactor Authentication
// ============================================================================

/**
 * Get the secret the Multifactor Authentication setup shows, to enter in an
 * authenticator app by hand. Found by its name: the field has no label.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getMultifactorSecretField = function(page) {
    return page.locator('.multifactor-authentication-secret input[name="secret"]')
}

/**
 * Get the QR code the Multifactor Authentication setup shows, for an
 * authenticator app to follow.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getMultifactorQRCode = function(page) {
    return page.getByRole('img', { name: /QR Code providing the authenticator app/ })
}

/**
 * On the Multifactor Authentication page, start setting it up, and wait for
 * the page to show the secret. Returns the secret, as an authenticator app
 * would take it.
 *
 * @param {Page} page   A window on the Multifactor Authentication page,
 * with it disabled.
 *
 * @returns {Promise<string>}
 */
const startMultifactorSetup = async function(page) {
    const started = waitForUserPatch(page)
    await page.getByRole('button', { name: 'Setup Multifactor Authentication', exact: true }).click()
    await started

    await page.getByRole('heading', { name: 'Configure Your MFA Device', exact: true }).waitFor()
    const secretLocator = getMultifactorSecretField(page)
    await eventually(async () => {
        if ( (await secretLocator.inputValue()).length === 0 ) {
            throw new Error(`The page hasn't shown the secret.`)
        }
    })
    return await secretLocator.inputValue()
}

/**
 * Get the alert the Multifactor Authentication setup shows when the code
 * entered to confirm it isn't accepted.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getMultifactorSetupError = function(page) {
    return page.getByRole('alert').filter({ hasText: 'Failed to confirm your setup.' })
}

/**
 * Enter `code` to confirm the Multifactor Authentication setup and click
 * "Confirm Setup", and wait for the server's answer.
 *
 * @param {Page} page   A window on the setup, showing the secret.
 * @param {string} code
 *
 * @returns {Promise<Response>} The server's answer to the code.
 */
const confirmMultifactorSetup = async function(page, code) {
    await getMultifactorCodeField(page).fill(code)
    const answered = page.waitForResponse((response) => response.request().method() === 'PATCH'
        && new URL(response.url()).pathname.endsWith('/authentication'))
    await page.getByRole('button', { name: 'Confirm Setup', exact: true }).click()
    return await answered
}

/**
 * Get the heading over the recovery codes the setup shows once it's
 * confirmed.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getRecoveryCodesHeading = function(page) {
    return page.getByRole('heading', { name: 'Save Your Recovery Codes', exact: true })
}

/**
 * Get the recovery codes the setup shows once it's confirmed. A value, read
 * from the page.
 *
 * @param {Page} page
 *
 * @returns {Promise<string[]>}
 */
const getRecoveryCodes = async function(page) {
    await getRecoveryCodesHeading(page).waitFor()
    // By class: the codes are plain blocks of a card, with no role.
    const codes = await page.locator('.user-account-setup-multifactor-authentication__code').allInnerTexts()
    return codes.map((code) => code.trim())
}

/**
 * Set up Multifactor Authentication from the Multifactor Authentication
 * page, with the code an authenticator app would show for the secret it
 * gives, and wait for the recovery codes. Returns the secret and the codes.
 *
 * @param {Page} page   A window on the Multifactor Authentication page,
 * with it disabled.
 *
 * @returns {Promise<Object>} `{ secret, recoveryCodes }`
 */
const setUpMultifactor = async function(page) {
    const secret = await startMultifactorSetup(page)
    const response = await confirmMultifactorSetup(page, await currentToken(secret))
    if ( ! response.ok() ) {
        throw new Error(`The setup wasn't confirmed: ${response.status()} ${await response.text()}`)
    }
    const recoveryCodes = await getRecoveryCodes(page)
    return { secret: secret, recoveryCodes: recoveryCodes }
}

/**
 * Get the button the Multifactor Authentication page offers once it's
 * enabled and the recovery codes have been put away.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getDisableMultifactorButton = function(page) {
    return page.getByRole('button', { name: 'Disable Multifactor Authentication', exact: true })
}

/**
 * Get the button the Multifactor Authentication page offers while it's
 * disabled.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getSetupMultifactorButton = function(page) {
    return page.getByRole('button', { name: 'Setup Multifactor Authentication', exact: true })
}

/**
 * Disable Multifactor Authentication from its page, answer "Yes" when asked
 * whether you're sure, and wait for it to be disabled.
 *
 * @param {Page} page   A window on the Multifactor Authentication page,
 * with it enabled.
 *
 * @returns {Promise<void>}
 */
const disableMultifactor = async function(page) {
    await getDisableMultifactorButton(page).click()

    const dialogLocator = page.getByRole('alertdialog').filter({ hasText: 'Are you sure you want to disable Multifactor Authentication?' })
    const disabled = waitForUserPatch(page)
    await dialogLocator.getByRole('button', { name: 'Yes', exact: true }).click()
    await disabled
    await getSetupMultifactorButton(page).waitFor()
}

// ============================================================================
// Change Email and Change Password
// ============================================================================

/**
 * Get the success message the Change Password form shows once the password
 * has been changed.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getPasswordChangedMessage = function(page) {
    return page.getByText('Password successfully updated!', { exact: true })
}

/**
 * Fill in the Change Password form and submit it, without waiting to see
 * whether it's accepted. Any field `passwords` leaves out is left as it is.
 *
 * @param {Page} page   A window on the Change Password page.
 * @param {Object} passwords `{ newPassword, confirmNewPassword,
 * oldPassword }`
 *
 * @returns {Promise<void>}
 */
const submitPasswordChange = async function(page, passwords) {
    const fields = [
        [ 'New Password', passwords.newPassword ],
        [ 'Confirm New Password', passwords.confirmNewPassword ],
        [ 'Old Password', passwords.oldPassword ]
    ]
    for (const [ label, value ] of fields) {
        if ( value !== undefined ) {
            await page.getByLabel(label, { exact: true }).fill(value)
        }
    }
    await page.getByRole('button', { name: 'Change Password', exact: true }).click()
}

/**
 * Change the password from the Change Password page, and wait for the form to
 * say it's changed. If the server refuses it, the page says so, and this
 * throws with what it said.
 *
 * @param {Page} page   A window on the Change Password page.
 * @param {string} oldPassword
 * @param {string} newPassword
 *
 * @returns {Promise<void>}
 */
const changePassword = async function(page, oldPassword, newPassword) {
    const errorLocator = getErrorDialog(page, 'Attempt to change your password')
    await submitPasswordChange(page, { newPassword: newPassword, confirmNewPassword: newPassword, oldPassword: oldPassword })
    await Promise.race([
        getPasswordChangedMessage(page).waitFor(),
        errorLocator.waitFor().then(async () => {
            throw new Error(`The password wasn't changed. The page says: "${await errorLocator.innerText()}"`)
        })
    ])
}

/**
 * Change the email from the Change Email page, and wait for the change to be
 * saved. If the server refuses it, the page says so, and this throws with
 * what it said.
 *
 * @param {Page} page   A window on the Change Email page.
 * @param {string} email    The new email.
 * @param {string} password The current password.
 *
 * @returns {Promise<void>}
 */
const changeEmail = async function(page, email, password) {
    await page.getByLabel('New Email', { exact: true }).fill(email)
    await page.getByLabel('Password', { exact: true }).fill(password)

    const saved = waitForUserPatch(page)
    await page.getByRole('button', { name: 'Change Email', exact: true }).click()
    await saved
}

// ============================================================================
// Danger Zone
// ============================================================================

/**
 * Get the question the Danger Zone asks before it deletes the account.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getDeleteAccountDialog = function(page) {
    return page.getByRole('alertdialog').filter({ hasText: 'Are you sure you want to delete your account?' })
}

/**
 * Delete the account from the Danger Zone page: click "Delete My Account",
 * answer "Yes", and wait to be logged out, on the root page. If the server
 * refuses, the page says so, and this throws with what it said.
 *
 * @param {Page} page   A window on the Danger Zone page.
 *
 * @returns {Promise<void>}
 */
const deleteAccount = async function(page) {
    await page.getByRole('button', { name: 'Delete My Account', exact: true }).click()

    const errorLocator = getErrorDialog(page, 'Attempt to delete account')
    const deleted = page.waitForResponse((response) => response.request().method() === 'DELETE'
        && /\/user\/[^/]+$/.test(new URL(response.url()).pathname))
    await getDeleteAccountDialog(page).getByRole('button', { name: 'Yes', exact: true }).click()
    const response = await deleted
    if ( ! response.ok() ) {
        await errorLocator.waitFor()
        throw new Error(`The account wasn't deleted. The page says: "${await errorLocator.innerText()}"`)
    }

    await getLogInButton(page).waitFor()
}

// ============================================================================
// The admin user list
// ============================================================================

/**
 * Get the admin user list's header: which of its users the page shows
 * ('Showing 1 to 20 of 45 Users').
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getAdminUserListCount = function(page) {
    return page.getByText(/^Showing (0 users|\d+ to \d+ of \d+ Users)$/)
}

/**
 * Wait for the page to fetch the admin user list, as its query `matches`,
 * and fail with what the server said if it couldn't.
 *
 * @param {Page} page
 * @param {Function} [matches]  Given the request's query (URLSearchParams),
 * whether it's the one to wait for. Any, by default.
 *
 * @returns {Promise<Response>} A promise to await after the action that
 * makes the request.
 */
const waitForAdminUserQuery = function(page, matches = () => true) {
    return page.waitForResponse((response) => {
        const url = new URL(response.url())
        return response.request().method() === 'GET' && url.pathname.endsWith('/users')
            && url.searchParams.get('admin') === 'true' && matches(url.searchParams)
    }).then(async (response) => {
        if ( ! response.ok() ) {
            throw new Error(`Fetching the admin user list failed: ${response.status()} ${await response.text()}`)
        }
        return response
    })
}

/**
 * Wait for the admin user list to show what `response`, its request for the
 * list, brought back: its header counts them, and each one on this page has a
 * row. While it loads, the header counts '0 users', as it does when there are
 * none, and nothing else says which it is, so this checks it against the
 * response.
 *
 * @param {Page} page
 * @param {Response} response From waitForAdminUserQuery().
 *
 * @returns {Promise<void>}
 */
const waitForAdminUserList = async function(page, response) {
    const { meta } = await response.json()
    const headerLocator = getAdminUserListCount(page)
    await headerLocator.waitFor()
    await eventually(async () => {
        const header = await headerLocator.innerText()
        const total = Number(/of (\d+) Users$/.exec(header)?.[1] ?? 0)
        if ( total !== Number(meta.count) ) {
            throw new Error(`The list's header counts ${total} of the ${meta.count} users it loaded.`)
        }

        const range = /(\d+) to (\d+)/.exec(header)
        const expected = range === null ? 0 : Number(range[2]) - Number(range[1]) + 1
        // Every row but the header has a link to the user's admin page.
        const shown = await page.getByRole('row').filter({ has: page.getByRole('link') }).count()
        if ( shown !== expected ) {
            throw new Error(`The list shows ${shown} of the ${expected} users its header counts.`)
        }
    })
}

/**
 * Open the admin user list, from the account menu's "Admin" and the admin
 * pages' "Users" link, as a person does, and wait for it to load.
 *
 * @param {Page} page   A window of a site admin, on any page of the app.
 *
 * @returns {Promise<void>}
 */
const openAdminUserList = async function(page) {
    await openAccountPage(page, 'Admin')

    const loaded = waitForAdminUserQuery(page)
    await page.getByRole('link', { name: 'Users', exact: true }).click()
    await page.waitForURL((url) => url.pathname === '/admin/users')
    await waitForAdminUserList(page, await loaded)
}

/**
 * Search the admin user list by `field` ('Name', 'Username' or 'Email') for
 * `text`, and wait for it to show what it finds.
 *
 * @param {Page} page   A window on the admin user list.
 * @param {string} field
 * @param {string} text
 *
 * @returns {Promise<void>}
 */
const searchAdminUserList = async function(page, field, text) {
    const parameter = field.toLowerCase()

    // Name is the field it starts with.
    const chosenLocator = page.getByRole('button', { name: 'Choose field', exact: true })
    if ( (await chosenLocator.innerText()).trim() !== field ) {
        await chosenLocator.click()
        await page.getByRole('menuitem', { name: field, exact: true }).click()
        await eventually(async () => {
            if ( (await chosenLocator.innerText()).trim() !== field ) {
                throw new Error(`The search is still by ${await chosenLocator.innerText()}.`)
            }
        })
    }

    const searched = waitForAdminUserQuery(page, (query) => query.get(parameter) === text)
    await page.getByRole('searchbox', { name: 'Search People', exact: true }).fill(text)
    await waitForAdminUserList(page, await searched)
}

/**
 * Get a user's row in the admin user list, found by the link to their admin
 * page, which is named for their id.
 *
 * @param {Page} page
 * @param {Object} user `{ id }`
 *
 * @returns {Locator}
 */
const getAdminUserRow = function(page, user) {
    return page.getByRole('row').filter({ has: page.getByRole('link', { name: user.id, exact: true }) })
}

/**
 * Get what each column of the admin user list says for a row, by the
 * column's heading: `{ ID, Name, Username, Email, Status, Role, ... }`. A
 * value, read from the page.
 *
 * @param {Page} page
 * @param {Locator} rowLocator From getAdminUserRow().
 *
 * @returns {Promise<Object>}
 */
const getAdminUserRowValues = async function(page, rowLocator) {
    // The first row is the header: it has no link to a user.
    const headings = await page.getByRole('row').first().getByRole('cell').allInnerTexts()
    const values = await rowLocator.getByRole('cell').allInnerTexts()

    const row = {}
    for (const [ index, heading ] of headings.entries()) {
        if ( heading.trim().length > 0 ) {
            row[heading.trim()] = values[index].trim()
        }
    }
    return row
}

/**
 * Open the menu at the end of a user's row in the admin user list, and get
 * the actions it offers. A value, read from the page; the menu's left open.
 *
 * @param {Locator} rowLocator From getAdminUserRow().
 *
 * @returns {Promise<string[]>}
 */
const openAdminUserMenu = async function(rowLocator) {
    await rowLocator.getByRole('button', { name: 'More options', exact: true }).click()
    const itemsLocator = rowLocator.getByRole('menuitem')
    await itemsLocator.first().waitFor()
    const items = await itemsLocator.allInnerTexts()
    return items.map((item) => item.trim())
}

/**
 * Take an action from the menu on a user's row in the admin user list,
 * opening it if it isn't: 'Confirm', 'Ban', 'Unban' or 'Delete'. Delete asks
 * whether you're sure, which this answers "Yes". Waits for the server to have
 * done it, and throws with what it said if it refused.
 *
 * @param {Locator} rowLocator From getAdminUserRow().
 * @param {string} action
 *
 * @returns {Promise<void>}
 */
const takeAdminUserAction = async function(rowLocator, action) {
    const page = rowLocator.page()
    const method = action === 'Delete' ? 'DELETE' : 'PATCH'
    const done = page.waitForResponse((response) => response.request().method() === method
        && /\/user\/[^/]+$/.test(new URL(response.url()).pathname))

    // Opened, unless it's open already.
    if ( await rowLocator.getByRole('menuitem').count() === 0 ) {
        await openAdminUserMenu(rowLocator)
    }
    await rowLocator.getByRole('menuitem', { name: action, exact: true }).click()
    if ( action === 'Delete' ) {
        await page.getByRole('alertdialog').getByRole('button', { name: 'Yes', exact: true }).click()
    }

    const response = await done
    if ( ! response.ok() ) {
        throw new Error(`'${action}' failed: ${response.status()} ${await response.text()}`)
    }
    await waitForPageToCatchUp(page, response)
}

// ============================================================================
// Notices
// ============================================================================

/**
 * Get the welcome notice the app shows over any page to a user who hasn't
 * closed it: a video, or "Welcome to Communities" where the video won't load,
 * and the buttons that close it.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getWelcomeNotice = function(page) {
    return page.getByRole('dialog').filter({ has: page.getByRole('button', { name: 'Get Started', exact: true }) })
}

/**
 * Close the welcome notice with its "Get Started" button, and wait for the
 * app to have saved that it's been seen.
 *
 * @param {Page} page
 *
 * @returns {Promise<void>}
 */
const closeWelcomeNotice = async function(page) {
    const noticeLocator = getWelcomeNotice(page)
    const saved = waitForUserPatch(page)
    await noticeLocator.getByRole('button', { name: 'Get Started', exact: true }).click()
    await saved
    await noticeLocator.waitFor({ state: 'detached' })
}

/**
 * Get the sections of the Terms of Service on the page that asks a new user
 * to accept them, in order. A value, read from the page.
 *
 * @param {Page} page
 *
 * @returns {Promise<Object[]>} `[ { letter, title, hasShortVersion } ]`
 */
const getTermsOfServiceSections = async function(page) {
    const headingsLocator = page.getByRole('article').getByRole('heading', { level: 2 })
    return await headingsLocator.evaluateAll((headings) => headings.map((heading) => {
        const [ letter, title ] = heading.innerText.split('. ')
        // Its short version, if it has one, is the paragraph right after its
        // heading.
        const next = heading.nextElementSibling
        return {
            letter: letter,
            title: title ?? '',
            hasShortVersion: next !== null && next.innerText.startsWith('Short version:')
        }
    }))
}

/**
 * On the page that asks a new user to accept the Terms of Service, accept
 * them, and wait for the app to let the user in.
 *
 * @param {Page} page
 *
 * @returns {Promise<void>}
 */
const acceptTermsOfService = async function(page) {
    const saved = waitForUserPatch(page)
    await page.getByRole('button', { name: 'Accept Terms of Service', exact: true }).click()
    await saved
    await page.waitForURL((url) => url.pathname !== '/accept-terms-of-service')
    await getAccountMenuButton(page).waitFor()
}

module.exports = {
    uniqueEmail: uniqueEmail,
    uniqueUsername: uniqueUsername,
    uniquePassword: uniquePassword,
    birthdateYearsAgo: birthdateYearsAgo,

    getFieldDescription: getFieldDescription,
    getFieldValidity: getFieldValidity,
    waitForUserPatch: waitForUserPatch,

    getRegistrationForm: getRegistrationForm,
    openRegistrationForm: openRegistrationForm,
    getRegistrationField: getRegistrationField,
    fillRegistrationForm: fillRegistrationForm,
    getRegistrationError: getRegistrationError,
    submitRegistrationForm: submitRegistrationForm,
    submitRegistration: submitRegistration,
    register: register,

    waitForEmailConfirmationPage: waitForEmailConfirmationPage,
    getConfirmationTokenField: getConfirmationTokenField,
    getConfirmationErrorDialog: getConfirmationErrorDialog,
    enterConfirmationToken: enterConfirmationToken,
    getResendErrorDialog: getResendErrorDialog,
    requestNewConfirmationEmail: requestNewConfirmationEmail,

    getMultifactorCodeField: getMultifactorCodeField,
    getMultifactorLogInError: getMultifactorLogInError,
    getMultifactorLimitError: getMultifactorLimitError,
    getRecoveryCodeField: getRecoveryCodeField,
    waitForVerification: waitForVerification,
    submitMultifactorCode: submitMultifactorCode,
    switchToRecoveryCode: switchToRecoveryCode,
    switchToMultifactorCode: switchToMultifactorCode,
    enterRecoveryCode: enterRecoveryCode,
    submitRecoveryCode: submitRecoveryCode,
    logInWithMultifactor: logInWithMultifactor,

    openAccountPage: openAccountPage,

    getNameField: getNameField,
    getAboutField: getAboutField,
    submitProfileForm: submitProfileForm,

    getProfile: getProfile,
    getProfileName: getProfileName,
    getProfileAbout: getProfileAbout,
    getProfileImage: getProfileImage,
    getMutualFriendsLink: getMutualFriendsLink,
    getNotFoundError: getNotFoundError,
    openProfile: openProfile,

    getUserListCount: getUserListCount,
    getUserListTotal: getUserListTotal,
    getUserBadge: getUserBadge,
    getInvitationBadge: getInvitationBadge,
    getUserBadgeNames: getUserBadgeNames,
    waitForUserListQuery: waitForUserListQuery,
    waitForUserList: waitForUserList,
    openUserList: openUserList,
    searchUserList: searchUserList,
    getFriendsHiddenMessage: getFriendsHiddenMessage,
    openProfileFriends: openProfileFriends,

    inviteByEmail: inviteByEmail,

    getPrivacyControl: getPrivacyControl,
    getPrivacyButton: getPrivacyButton,
    choosePrivacy: choosePrivacy,
    getSwitchState: getSwitchState,
    flipSwitch: flipSwitch,
    getNotificationSetting: getNotificationSetting,
    getNotificationSwitch: getNotificationSwitch,
    getNotificationSwitchStates: getNotificationSwitchStates,
    NOTIFICATION_TYPES: NOTIFICATION_TYPES,
    notificationSettings: notificationSettings,

    recordDesktopNotifications: recordDesktopNotifications,
    getDesktopNotifications: getDesktopNotifications,
    clickDesktopNotification: clickDesktopNotification,

    getMultifactorSecretField: getMultifactorSecretField,
    getMultifactorQRCode: getMultifactorQRCode,
    startMultifactorSetup: startMultifactorSetup,
    getMultifactorSetupError: getMultifactorSetupError,
    confirmMultifactorSetup: confirmMultifactorSetup,
    getRecoveryCodesHeading: getRecoveryCodesHeading,
    getRecoveryCodes: getRecoveryCodes,
    setUpMultifactor: setUpMultifactor,
    getDisableMultifactorButton: getDisableMultifactorButton,
    getSetupMultifactorButton: getSetupMultifactorButton,
    disableMultifactor: disableMultifactor,

    getPasswordChangedMessage: getPasswordChangedMessage,
    submitPasswordChange: submitPasswordChange,
    changePassword: changePassword,
    changeEmail: changeEmail,

    getDeleteAccountDialog: getDeleteAccountDialog,
    deleteAccount: deleteAccount,

    getAdminUserListCount: getAdminUserListCount,
    waitForAdminUserQuery: waitForAdminUserQuery,
    waitForAdminUserList: waitForAdminUserList,
    openAdminUserList: openAdminUserList,
    searchAdminUserList: searchAdminUserList,
    getAdminUserRow: getAdminUserRow,
    getAdminUserRowValues: getAdminUserRowValues,
    openAdminUserMenu: openAdminUserMenu,
    takeAdminUserAction: takeAdminUserAction,

    getWelcomeNotice: getWelcomeNotice,
    closeWelcomeNotice: closeWelcomeNotice,
    getTermsOfServiceSections: getTermsOfServiceSections,
    acceptTermsOfService: acceptTermsOfService
}
