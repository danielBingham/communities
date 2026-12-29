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
 * Getting around the app: opening pages, the header and its notification
 * menu, logging in and out through the UI.
 *
 * Like the rest of test/e2e/lib, these find things the way a person (or a
 * screen reader) does, by role and accessible name, so they don't break when
 * markup or class names change. Playwright waits for each element before it
 * acts on it, up to config.TIMEOUT.
 *
 * Across test/e2e/lib, a function named get...() returns something from the
 * page, usually a Playwright Locator for the test to act on or check, and
 * does nothing to the page. The rest are actions.
 ******************************************************************************/

const config = require('./config')
const { eventually, waitForPageToCatchUp } = require('./wait')

// How long to wait for a notification to arrive: the worker sends them, on
// its own time.
const NOTIFICATION_TIMEOUT = Math.max(config.TIMEOUT, 30000)

/**
 * Get the button that opens the header's account menu, which only a logged in
 * user has.
 */
const getAccountMenuButton = function(page) {
    return page.getByRole('banner').getByRole('button', { name: 'Account Menu' })
}

/**
 * Get the button that opens the header's notification menu. Its accessible
 * name counts what's unread: 'Notifications, 2 unread', or just
 * 'Notifications'.
 */
const getNotificationsButton = function(page) {
    return page.getByRole('banner').getByRole('button', { name: /^Notifications\b/ })
}

/**
 * Get the number on the notification menu's button, which counts what's
 * unread. It's only there when something is. Found by class: it's hidden from
 * screen readers, which get the count from the button's name.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getUnreadIndicator = function(page) {
    return getNotificationsButton(page).locator('.unread-indicator')
}

/**
 * Get the question the app asks under the notification menu's button, in a
 * browser that hasn't been asked yet (openAs()'s `allowNotifications: false`):
 * 'Show desktop notifications?', with "No" and "Yes" buttons.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getDesktopNotificationsQuestion = function(page) {
    return page.getByRole('banner').getByRole('dialog').filter({ hasText: 'Show desktop notifications?' })
}

/**
 * Get the "Mark All Read" link at the top of the header's notification menu,
 * once it's open.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getMarkAllReadLink = function(page) {
    return page.getByRole('banner').getByRole('menuitem', { name: 'Mark All Read', exact: true })
}

/**
 * Get the notifications in the header's notification menu, once it's open,
 * whose text includes `text` (a string or a RegExp). Each says what happened,
 * like 'Test User2 mentioned you in their comment, "...", on a post by Test
 * User1, "...".', and follows a link to it when clicked.
 */
const getNotifications = function(page, text) {
    return page.getByRole('banner').getByRole('menuitem').filter({ hasText: text })
}

/**
 * Get the notifications getNotifications() does that are unread. For one
 * whose text doesn't say which test it's from ('Test User1 sent you a friend
 * request.'): mark what's there read first (markNotificationsRead()), and an
 * unread one is new. Found by class: nothing else says one is read.
 *
 * @param {Page} page
 * @param {string|RegExp} text
 *
 * @returns {Locator}
 */
const getUnreadNotifications = function(page, text) {
    return getNotifications(page, text).and(page.locator('.notification:not(.read)'))
}

/**
 * Get every notification in the header's notification menu, once it's open,
 * newest first. Found by class, to leave out the menu's "Mark All Read".
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getAllNotifications = function(page) {
    return page.getByRole('banner').getByRole('menuitem').and(page.locator('.notification'))
}

/**
 * Open `path` and wait for the app to have loaded it, logged in.
 */
const openPage = async function(page, path) {
    await page.goto(path)
    await getAccountMenuButton(page).waitFor()
}

/**
 * Open the header's notification menu on the page as it is, without loading
 * it again. For a test that checks what the menu shows after something the
 * test did on the page; to open the menu on a fresh page, use
 * openNotifications().
 *
 * @param {Page} page
 *
 * @returns {Promise<void>}
 */
const openNotificationMenu = async function(page) {
    await getNotificationsButton(page).click()
    await getMarkAllReadLink(page).waitFor()
}

/**
 * Open `path` (the feed, by default) and the header's notification menu, with
 * the user's notifications loaded. Until they are, the menu says "No
 * notifications.", so this waits for the app to have them before opening it:
 * then what the menu shows, and doesn't, is what the user has been sent.
 */
const openNotifications = async function(page, path = '/') {
    const loaded = page.waitForResponse((response) => response.request().method() === 'GET'
        && new URL(response.url()).pathname.endsWith('/notifications'))
    await openPage(page, path)
    await waitForPageToCatchUp(page, await loaded)
    await openNotificationMenu(page)
}

/**
 * Mark every notification the user has read, from the header's notification
 * menu on a fresh page, and wait for the menu's button to say none are
 * unread.
 *
 * @param {Page} page
 *
 * @returns {Promise<void>}
 */
const markNotificationsRead = async function(page) {
    await openNotifications(page)
    const buttonLocator = getNotificationsButton(page)
    if ( await buttonLocator.getAttribute('aria-label') === 'Notifications' ) {
        return
    }

    await getMarkAllReadLink(page).click()
    await eventually(async () => {
        const label = await buttonLocator.getAttribute('aria-label')
        if ( label !== 'Notifications' ) {
            throw new Error(`The notification menu's button still says '${label}'.`)
        }
    })
}

/**
 * Wait for `page`'s next load to be ready to receive notifications live: the
 * app opens its WebSocket, subscribes to new notifications over it, and the
 * server confirms the subscription. Until then, a notification the worker
 * sends doesn't reach the page, though it's there the next time the page
 * loads.
 *
 * Call it before the action that loads the page, and await it after.  It works
 * for a page that's already loaded, too, before an action that makes the app
 * open its WebSocket again.
 *
 * @param {Page} page
 *
 * @returns {Promise<void>}
 */
const waitForNotificationSubscription = function(page) {
    return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
            page.off('websocket', onWebSocket)
            reject(new Error(`The page didn't subscribe to notifications over its WebSocket within ${NOTIFICATION_TIMEOUT}ms.`))
        }, NOTIFICATION_TIMEOUT)

        // The app's WebSocket is at /socket. In development, webpack's dev
        // server opens one of its own.
        const onWebSocket = function(webSocket) {
            if ( new URL(webSocket.url()).pathname !== '/socket' ) {
                return
            }

            webSocket.on('framereceived', ({ payload }) => {
                let event = null
                try {
                    event = JSON.parse(payload)
                } catch (error) {
                    return
                }

                if ( event.entity === 'Notification' && event.action === 'confirmSubscription' && event.context?.action === 'create' ) {
                    clearTimeout(timeout)
                    page.off('websocket', onWebSocket)
                    resolve()
                }
            })
        }
        page.on('websocket', onWebSocket)
    })
}

/**
 * Open `path` (the feed, by default) and the header's notification menu, as
 * openNotifications() does, and wait for the page to be ready to receive
 * notifications live (waitForNotificationSubscription()). For a test that
 * waits for a notification to arrive in the open menu, without loading the
 * page again: the only way the app shows a desktop notification for it.
 *
 * @param {Page} page
 * @param {string} [path]
 *
 * @returns {Promise<void>}
 */
const openLiveNotifications = async function(page, path = '/') {
    const subscribed = waitForNotificationSubscription(page)
    await openNotifications(page, path)
    await subscribed
}

/**
 * Wait for `notificationLocator` (from getNotifications()) to arrive, and
 * leave the notification menu open on it. The worker sends notifications, so
 * one may take a moment: this opens the menu again, on a fresh page, until
 * it's there.
 */
const waitForNotification = async function(page, notificationLocator) {
    await eventually(async () => {
        await openNotifications(page)
        await notificationLocator.first().waitFor({ timeout: 1000 })
    }, { timeout: NOTIFICATION_TIMEOUT })
}

/**
 * Follow one of the header's links: 'Feeds', 'Friends' or 'Groups'.
 */
const followHeaderLink = async function(page, name) {
    await page.getByRole('banner').getByRole('link', { name: name, exact: true }).click()
}

/**
 * Log out through the account menu. The client clears local storage and
 * reloads the root page, logged out.
 */
const logOut = async function(page) {
    await getAccountMenuButton(page).click()
    await page.getByRole('menuitem', { name: 'Log Out' }).click()
    await getLogInButton(page).waitFor()
}

/**
 * Get the header's "Log In" button, which only a logged out visitor has.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getLogInButton = function(page) {
    return page.getByRole('banner').getByRole('button', { name: 'Log In', exact: true })
}

/**
 * Get the login page's form. Found by its "Log In" button: its heading is the
 * page's, outside the form, and the header's "Log In" button isn't in a form.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getLogInForm = function(page) {
    return page.locator('form').filter({ has: page.getByRole('button', { name: 'Log In', exact: true }) })
}

/**
 * Get what the login form says when a log in fails: 'Login failed.', say.
 * Found by class: it's a plain block of the form, with no role.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getLogInError = function(page) {
    return getLogInForm(page).locator('.error .error').filter({ hasText: /\S/ })
}

/**
 * Open the login page and submit `credentials` (a fixture, or anything with
 * an `email` and a `password`), without waiting to see whether they're
 * accepted. For tests of a log in that should fail, or that should ask for a
 * Multifactor Authentication code.
 *
 * @param {Page} page
 * @param {Object} credentials `{ email, password }`
 *
 * @returns {Promise<void>}
 */
const submitLogIn = async function(page, credentials) {
    await page.goto('/login')

    const formLocator = getLogInForm(page)
    await formLocator.getByRole('textbox', { name: 'Email', exact: true }).fill(credentials.email)
    await formLocator.getByRole('textbox', { name: 'Password', exact: true }).fill(credentials.password)
    await formLocator.getByRole('button', { name: 'Log In' }).click()
}

/**
 * Log in as `fixture` (or anything with an `email` and a `password`) through
 * the login page.
 *
 * @param {Page} page
 * @param {Object} fixture
 *
 * @returns {Promise<void>}
 */
const logIn = async function(page, fixture) {
    await submitLogIn(page, fixture)
    await getAccountMenuButton(page).waitFor()
}

/**
 * Get the dialog the app shows when a request fails: '<action> failed.',
 * with what the server said, and a "Continue" button. `action` is how the
 * page names the request: 'Attempt to change your password', say.
 *
 * @param {Page} page
 * @param {string} action
 *
 * @returns {Locator}
 */
const getErrorDialog = function(page, action) {
    return page.getByRole('dialog').filter({ hasText: `${action} failed.` })
}

module.exports = {
    NOTIFICATION_TIMEOUT: NOTIFICATION_TIMEOUT,

    getAccountMenuButton: getAccountMenuButton,
    getNotificationsButton: getNotificationsButton,
    getUnreadIndicator: getUnreadIndicator,
    getDesktopNotificationsQuestion: getDesktopNotificationsQuestion,
    getMarkAllReadLink: getMarkAllReadLink,
    getNotifications: getNotifications,
    getUnreadNotifications: getUnreadNotifications,
    getAllNotifications: getAllNotifications,
    openPage: openPage,
    openNotificationMenu: openNotificationMenu,
    openNotifications: openNotifications,
    markNotificationsRead: markNotificationsRead,
    waitForNotificationSubscription: waitForNotificationSubscription,
    waitForNotificationSubscription: waitForNotificationSubscription,
    openLiveNotifications: openLiveNotifications,
    waitForNotification: waitForNotification,
    followHeaderLink: followHeaderLink,
    logOut: logOut,
    getLogInButton: getLogInButton,
    getLogInForm: getLogInForm,
    getLogInError: getLogInError,
    submitLogIn: submitLogIn,
    logIn: logIn,
    getErrorDialog: getErrorDialog
}
