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
 * How two users stand with each other, in the browser: the buttons on a
 * profile and on a user's badge that send, accept, reject and cancel friend
 * requests, remove friends, and block and unblock people; and the mutual
 * friends a profile lists.
 *
 * Profiles and the lists of users (Friends, Requests, a profile's Friends tab)
 * are in users.js.
 *
 * The get...() functions return a Locator (or, where they say so, a value
 * read from the page) and do nothing to the page; the rest are actions.
 *
 * For making friends and blocking as a test's starting point, without the UI,
 * use test/lib/relationships.js. The notifications friend requests send are
 * in the header's notification menu (app.js); the ...NotificationText()
 * functions at the end give the text of each, as the server words it.
 ******************************************************************************/

const config = require('./config')
const { getProfile, getProfileName, getMutualFriendsLink, openProfile } = require('./users')
const { eventually, waitForPageToCatchUp } = require('./wait')

// How long to wait for a change to a friendship to reach the mutual friends
// profiles show: the worker works them out, on its own time.
const MUTUAL_FRIENDS_TIMEOUT = Math.max(config.TIMEOUT, 30000)

// ============================================================================
// Friend and block buttons
// ============================================================================

// The buttons that change a friendship, and the request each one sends.
const FRIEND_ACTIONS = {
    'Add Friend': 'POST',
    'Accept': 'PATCH',
    'Reject': 'DELETE',
    'Cancel': 'DELETE',
    'Remove': 'DELETE'
}

/**
 * Get one of the friend or block buttons on a profile or a user's badge:
 * 'Add Friend', 'Accept', 'Reject', 'Cancel', 'Remove', 'Block' or 'Unblock'.
 *
 * @param {Locator} scopeLocator The profile, from userLib.getProfile(), or the
 * badge, from userLib.getUserBadge().
 * @param {string} name
 *
 * @returns {Locator}
 */
const getRelationshipButton = function(scopeLocator, name) {
    return scopeLocator.getByRole('button', { name: name, exact: true })
}

/**
 * Get the names of all the friend and block buttons on a profile or a user's
 * badge, in the order it shows them: [ 'Add Friend', 'Block' ] on a
 * stranger's profile, [ 'Accept', 'Reject' ] on the badge of someone who's
 * sent a request. A value, read from the page.
 *
 * Until the page knows how the two users stand, it offers what it would to
 * strangers. openProfileButtons() waits for it to know. After an action, the
 * page asks again, so check the names with eventually().
 *
 * @param {Locator} scopeLocator As getRelationshipButton() takes it.
 *
 * @returns {Promise<string[]>}
 */
const getRelationshipButtonNames = async function(scopeLocator) {
    const names = await scopeLocator.getByRole('button').allInnerTexts()
    return names.map((name) => name.trim())
}

/**
 * Open the profile of a user the viewer can see, and wait for its friend and
 * block buttons to know how the viewer stands with them. For a profile that
 * may not be found, or the viewer's own, use userLib.openProfile().
 *
 * @param {Page} page
 * @param {Object} user `{ id, username }`
 *
 * @returns {Promise<Locator>} The profile.
 */
const openProfileButtons = async function(page, user) {
    // The relationship comes with the profile, if there is one. If not, the
    // page asks for it on its own, and the server answers 404. (Caught here,
    // so it doesn't go unhandled when the page never asks; it's still awaited
    // below when it does.)
    const profileAnswered = page.waitForResponse((response) => {
        const url = new URL(response.url())
        return url.pathname.endsWith('/users') && url.searchParams.get('username') === user.username
    })
    const relationshipAnswered = page.waitForResponse((response) => response.request().method() === 'GET'
        && new URL(response.url()).pathname.endsWith(`/relationship/${user.id}`))
    relationshipAnswered.catch(() => {})

    const [ profileResponse ] = await Promise.all([ profileAnswered, openProfile(page, user) ])
    const { relations } = await profileResponse.json()
    if ( Object.keys(relations.userRelationships).length === 0 ) {
        await waitForPageToCatchUp(page, await relationshipAnswered)
    } else {
        await waitForPageToCatchUp(page, profileResponse)
    }

    const profileLocator = getProfile(page, user)
    await getProfileName(profileLocator).waitFor()
    return profileLocator
}

/**
 * Wait for the page to send a request that changes a relationship, and fail
 * with what the server said if it was refused.
 *
 * @param {Page} page
 * @param {string} method 'POST' to ask to be friends or to block, 'PATCH' to
 * accept a request, 'DELETE' to remove whatever's there.
 *
 * @returns {Promise<Response>} A promise to await after the action that
 * sends the request.
 */
const waitForRelationshipChange = function(page, method) {
    return page.waitForResponse((response) => response.request().method() === method
        && /\/user\/[^/]+\/(relationships|relationship\/[^/]+)$/.test(new URL(response.url()).pathname)
    ).then(async (response) => {
        if ( ! response.ok() ) {
            throw new Error(`The relationship change was refused: ${response.status()} ${await response.text()}`)
        }
        return response
    })
}

/**
 * Click one of the friend buttons on a profile or a user's badge, and wait for
 * the change to be saved and the button to go.
 *
 * @param {Locator} scopeLocator As getRelationshipButton() takes it.
 * @param {string} action 'Add Friend', 'Accept', 'Reject', 'Cancel' or
 * 'Remove'.
 *
 * @returns {Promise<void>}
 */
const takeFriendAction = async function(scopeLocator, action) {
    if ( ! ( action in FRIEND_ACTIONS ) ) {
        throw new Error(`There's no friend button '${action}': choose one of ${Object.keys(FRIEND_ACTIONS).join(', ')}.`)
    }

    const buttonLocator = getRelationshipButton(scopeLocator, action)
    const changed = waitForRelationshipChange(scopeLocator.page(), FRIEND_ACTIONS[action])
    await buttonLocator.click()
    await changed
    await buttonLocator.waitFor({ state: 'detached' })
}

/**
 * Get the question "Block" asks before it blocks a user.
 *
 * @param {Page} page
 * @param {Object} fixture The user, as getFixture() (or loginAs()'s
 * `fixture`) gives them.
 *
 * @returns {Locator}
 */
const getBlockDialog = function(page, fixture) {
    return page.getByRole('alertdialog').filter({ hasText: `Are you sure you want to block ${fixture.name}?` })
}

/**
 * Get the question "Unblock" asks before it unblocks a user.
 *
 * @param {Page} page
 * @param {Object} fixture As getBlockDialog() takes it.
 *
 * @returns {Locator}
 */
const getUnblockDialog = function(page, fixture) {
    return page.getByRole('alertdialog').filter({ hasText: `Are you sure you want to unblock ${fixture.name}?` })
}

/**
 * Block a user from their profile: click "Block", answer "Yes", and wait for
 * the block to be saved and the profile to offer "Unblock".
 *
 * @param {Locator} profileLocator From openProfileButtons().
 * @param {Object} fixture As getBlockDialog() takes it.
 *
 * @returns {Promise<void>}
 */
const blockFromProfile = async function(profileLocator, fixture) {
    const page = profileLocator.page()
    await getRelationshipButton(profileLocator, 'Block').click()

    const blocked = waitForRelationshipChange(page, 'POST')
    await getBlockDialog(page, fixture).getByRole('button', { name: 'Yes', exact: true }).click()
    await blocked
    await getRelationshipButton(profileLocator, 'Unblock').waitFor()
}

// ============================================================================
// Mutual friends
// ============================================================================

/**
 * Wait for a user's profile to count `count` of the viewer's friends as mutual
 * friends, and leave the page on it. The worker works out mutual friends after
 * a friendship's made or ends, so it may take a moment: this opens the profile
 * again until it's caught up.
 *
 * @param {Page} page
 * @param {Object} user `{ id, username }`
 * @param {number} count 0 for a profile that shows no mutual friends.
 *
 * @returns {Promise<Locator>} The profile.
 */
const waitForMutualFriends = async function(page, user, count) {
    return await eventually(async () => {
        const profileLocator = await openProfileButtons(page, user)
        const linkLocator = getMutualFriendsLink(profileLocator)
        const shown = await linkLocator.count() === 0 ? 0 : Number.parseInt(await linkLocator.innerText())
        if ( shown !== count ) {
            throw new Error(`The profile shows ${shown} mutual friends, not ${count}.`)
        }
        return profileLocator
    }, { timeout: MUTUAL_FRIENDS_TIMEOUT, interval: 1000 })
}

/**
 * Open the list of the viewer's mutual friends with a user, from the link on
 * their profile that counts them ('1 mutual friend').
 *
 * @param {Locator} profileLocator From openProfileButtons().
 *
 * @returns {Promise<Locator>} The dialog that lists them.
 */
const openMutualFriends = async function(profileLocator) {
    await getMutualFriendsLink(profileLocator).click()

    // Found by class: the dialog has no name.
    const dialogLocator = profileLocator.page().locator('.mutuals-tag__modal').getByRole('dialog')
    await dialogLocator.waitFor()
    return dialogLocator
}

/**
 * Get the names in a list of mutual friends. A value, read from the page.
 * Each says 'Anonymous' until the page has loaded that user, so check them
 * with eventually().
 *
 * @param {Locator} dialogLocator From openMutualFriends().
 *
 * @returns {Promise<string[]>}
 */
const getMutualFriendNames = async function(dialogLocator) {
    // Found by class: each is plain text around a link.
    const names = await dialogLocator.locator('.user-tag').allInnerTexts()
    return names.map((name) => name.trim())
}

// ============================================================================
// Notifications
// ============================================================================

/**
 * What the notification of a friend request says.
 *
 * @param {Object} requester The fixture who sent it.
 *
 * @returns {string}
 */
const requestNotificationText = function(requester) {
    return `${requester.name} sent you a friend request.`
}

/**
 * What the notification that a friend request was accepted says.
 *
 * @param {Object} accepter The fixture who accepted it.
 *
 * @returns {string}
 */
const acceptedNotificationText = function(accepter) {
    return `${accepter.name} accepted your friend request.`
}

module.exports = {
    getRelationshipButton: getRelationshipButton,
    getRelationshipButtonNames: getRelationshipButtonNames,
    openProfileButtons: openProfileButtons,
    waitForRelationshipChange: waitForRelationshipChange,
    takeFriendAction: takeFriendAction,

    getBlockDialog: getBlockDialog,
    getUnblockDialog: getUnblockDialog,
    blockFromProfile: blockFromProfile,

    waitForMutualFriends: waitForMutualFriends,
    openMutualFriends: openMutualFriends,
    getMutualFriendNames: getMutualFriendNames,

    requestNotificationText: requestNotificationText,
    acceptedNotificationText: acceptedNotificationText
}
