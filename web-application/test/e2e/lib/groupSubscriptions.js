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
 * A member's notification setting for a group in the browser: the bell on
 * the group's profile that shows it, the bell's menu that changes it, and
 * the notification of a new post that "Posts" sends.
 *
 * The get...() functions return a Locator (or, where they say so, a value
 * read from the page) and do nothing to the page; the rest are actions.
 *
 * The bell is on the group's page: open it with groupLib.openGroup(), which
 * waits for the profile the bell loads with. To change a setting as a test's
 * starting point, without the UI, use test/lib/groupSubscriptions.js.
 *
 * Subscribing to a single post, from its menu, is in posts.js.
 ******************************************************************************/

const { getGroupProfile } = require('./groups')
const { waitForPageToCatchUp } = require('./wait')

// The settings: what the bell's accessible name calls each, and what its menu
// does.
const SETTINGS = {
    'posts': 'Posts',
    'mentions': 'Mentions and Replies',
    'unsubscribed': 'Unsubscribe'
}

/**
 * Get the bell on the group's profile, which opens the menu of notification
 * settings. Only a member of the group has one.
 *
 * @param {Page} page A window on the group's page.
 *
 * @returns {Locator}
 */
const getBell = function(page) {
    return getGroupProfile(page).getByRole('button', { name: /^Group subscription:/ })
}

/**
 * Get the setting the bell shows, as its menu names it: 'Posts', 'Mentions
 * and Replies' or 'Unsubscribe'. A value, read from the page.
 *
 * To the eye, the bell shows its setting only by its icon. This reads its
 * accessible name, which says it: 'Group subscription: mentions'. If that
 * isn't one of the three, this returns what it says as it is.
 *
 * @param {Page} page A window on the group's page.
 *
 * @returns {Promise<string>}
 */
const getSetting = async function(page) {
    const label = await getBell(page).getAttribute('aria-label')
    const status = label.replace(/^Group subscription: /, '')
    return SETTINGS[status] ?? status
}

/**
 * Get the settings in the bell's menu, once it's open.
 *
 * @param {Page} page A window on the group's page.
 *
 * @returns {Locator}
 */
const getSettingMenuItems = function(page) {
    return getGroupProfile(page).getByRole('menuitem')
}

/**
 * Get the settings the bell's menu offers, once it's open, in order, each
 * with its explanation. A value, read from the page.
 *
 * @param {Page} page A window on the group's page.
 *
 * @returns {Promise<Object[]>} [{ name, explanation }]
 */
const getOfferedSettings = async function(page) {
    const offered = []
    for (const itemLocator of await getSettingMenuItems(page).all()) {
        // By class: the name and its explanation are both plain blocks of
        // the menu item.
        const explanationLocator = itemLocator.locator('.group-subscription-control__status__explanation')
        const explanation = (await explanationLocator.innerText()).trim()
        const text = (await itemLocator.innerText()).trim()
        const name = text.replace(explanation, '').trim()
        offered.push({ name: name, explanation: explanation })
    }
    return offered
}

/**
 * Open the bell's menu, and wait for it.
 *
 * @param {Page} page A window on the group's page.
 *
 * @returns {Promise<void>}
 */
const openBell = async function(page) {
    await getBell(page).click()
    await getSettingMenuItems(page).first().waitFor()
}

/**
 * Choose `setting` from the bell's menu, and wait for it to be saved. Fails
 * with what the server said if it's refused.
 *
 * @param {Page} page A window on the group's page.
 * @param {string} setting 'Posts', 'Mentions and Replies' or 'Unsubscribe'.
 *
 * @returns {Promise<void>}
 */
const chooseSetting = async function(page, setting) {
    await openBell(page)

    const saved = page.waitForResponse((response) => response.request().method() === 'PATCH'
        && /\/group\/[^/]+\/subscription$/.test(new URL(response.url()).pathname))
    // The item's name is the setting's, followed by its explanation.
    await getSettingMenuItems(page).filter({ hasText: new RegExp(`^\\s*${setting}`) }).click()

    const response = await saved
    if ( ! response.ok() ) {
        throw new Error(`Changing the group's notification setting to '${setting}' failed: ${response.status()} ${await response.text()}`)
    }
    await waitForPageToCatchUp(page, response)
}

/**
 * The text of the notification a member set to "Posts" gets of a new post in
 * the group. It doesn't say which post: follow it to find out.
 *
 * @param {Group} group
 *
 * @returns {string}
 */
const newPostNotificationText = function(group) {
    return `There's a new post in ${group.title}`
}

module.exports = {
    getBell: getBell,
    getSetting: getSetting,
    getSettingMenuItems: getSettingMenuItems,
    getOfferedSettings: getOfferedSettings,
    openBell: openBell,
    chooseSetting: chooseSetting,

    newPostNotificationText: newPostNotificationText
}
