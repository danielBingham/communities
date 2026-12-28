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
 * A group's members in the browser: the lists under the group menu's
 * "Members" (Members, Administrators, and, for the group's moderators,
 * Invitations, Requests, Banned Users and Email Invitations), each member's
 * badge and the menu of actions on it, and the page that invites the user's
 * friends to the group.
 *
 * The buttons in the group's menu that join, leave, ask to join, accept or
 * reject a membership are in groups.js, with the rest of the group's page.
 *
 * The get...() functions return a Locator (or, where they say so, a value
 * read from the page) and do nothing to the page; the rest are actions.
 ******************************************************************************/

const { eventually, checkListsLoaded } = require('./wait')
const { followGroupLink, waitForMembershipChange } = require('./groups')

// ============================================================================
// The member lists
// ============================================================================

// The lists, by the name of their link in the group menu's "Members"
// submenu, and what the header of each calls what it counts ('1 to 2 of 2
// Banned Members').
const LISTS = {
    'Members': 'Members',
    'Administrators': 'Administrators',
    'Invitations': 'Invitations',
    'Requests': 'Requests',
    'Banned Users': 'Banned Members',
    'Email Invitations': 'Invitations'
}

/**
 * Check `name` is one of the lists, and get what its header counts.
 *
 * @param {string} name
 *
 * @returns {string}
 */
const getDescriptor = function(name) {
    if ( ! ( name in LISTS ) ) {
        throw new Error(`There's no member list '${name}': choose one of ${Object.keys(LISTS).join(', ')}.`)
    }
    return LISTS[name]
}

/**
 * Get the member list's header: how many it has ('0 Members', '1 to 2 of 2
 * Members').
 *
 * @param {Page} page
 * @param {string} name The list's link: 'Members', 'Banned Users', ...
 *
 * @returns {Locator}
 */
const getMemberListCount = function(page, name) {
    const descriptor = getDescriptor(name)
    return page.getByText(new RegExp(`^(0 ${descriptor}|\\d+ to \\d+\\s*of \\d+ ${descriptor})$`))
}

/**
 * Wait for the page to fetch a list of the group's members whose query
 * `matches`, and fail with what the server said if it couldn't.
 *
 * @param {Page} page
 * @param {Function} [matches] Given the request's query (URLSearchParams),
 * whether it's the one to wait for. Any, by default.
 *
 * @returns {Promise<Response>} A promise to await after the action that
 * makes the request.
 */
const waitForMemberQuery = function(page, matches = () => true) {
    return page.waitForResponse((response) => {
        const url = new URL(response.url())
        return response.request().method() === 'GET'
            && /\/group\/[^/]+\/members$/.test(url.pathname)
            && matches(url.searchParams)
    }).then(async (response) => {
        if ( ! response.ok() ) {
            throw new Error(`Fetching the group's members failed: ${response.status()} ${await response.text()}`)
        }
        return response
    })
}

/**
 * Wait for the member list on the page to show what it's fetched: its header
 * counts them once it has them, and each one's badge shows once their profile
 * has loaded, after. Wait for the list's request (waitForMemberQuery()) first:
 * until it's made, the list on the page is the old one.
 *
 * @param {Page} page
 * @param {string} name The list's link: 'Members', 'Banned Users', ...
 *
 * @returns {Promise<void>}
 */
const waitForMemberList = async function(page, name) {
    const headerLocator = getMemberListCount(page, name)
    await headerLocator.waitFor()
    await eventually(async () => {
        await checkListsLoaded(page)
        const range = /^(\d+) to (\d+)/.exec(await headerLocator.innerText())
        const expected = range === null ? 0 : Number(range[2]) - Number(range[1]) + 1
        // By class, as getMemberBadge() finds them.
        const shown = await page.locator('.group-member-badge').count()
        if ( shown < expected ) {
            throw new Error(`The list of ${getDescriptor(name).toLowerCase()} shows ${shown} of the ${expected} its header counts.`)
        }
    })
}

/**
 * Open one of the group's member lists, from the group menu's "Members"
 * submenu, and wait for it to load: 'Members', 'Administrators', and, for
 * the group's moderators, 'Invitations', 'Requests', 'Banned Users' and
 * 'Email Invitations'.
 *
 * Following the link to the list that's already open doesn't fetch it
 * again: to see it fresh, open the group again (groupLib.openGroup()) first.
 *
 * @param {Page} page A window on the group's page.
 * @param {string} name
 *
 * @returns {Promise<void>}
 */
const openMemberList = async function(page, name) {
    getDescriptor(name)
    const loaded = waitForMemberQuery(page)
    await followGroupLink(page, name)
    await loaded
    await waitForMemberList(page, name)
}

/**
 * Get the badge `fixture` has in the member list in `scope`, found by the
 * link to their profile. Found by class: a badge is a plain block of the
 * list, with no role or name.
 *
 * @param {Page|Locator} scope
 * @param {Object} fixture The member, as getFixture() (or loginAs()'s
 * `fixture`) gives them.
 *
 * @returns {Locator}
 */
const getMemberBadge = function(scope, fixture) {
    const page = typeof scope.page === 'function' ? scope.page() : scope
    return scope.locator('.group-member-badge').filter({ has: page.locator(`a[href="/${fixture.username}"]`) })
}

/**
 * Get the link to a member's profile, on their badge: their name.
 *
 * @param {Locator} memberBadgeLocator From getMemberBadge().
 *
 * @returns {Locator}
 */
const getMemberLink = function(memberBadgeLocator) {
    // By class: the badge's other links (its image) go to the profile too.
    return memberBadgeLocator.locator('.group-member-badge__name').getByRole('link')
}

/**
 * Get the role a member's badge shows: 'Admin' or 'Moderator', or nothing,
 * for a plain member. Found by class: it's plain text.
 *
 * @param {Locator} memberBadgeLocator From getMemberBadge().
 *
 * @returns {Locator}
 */
const getMemberRole = function(memberBadgeLocator) {
    return memberBadgeLocator.locator('.group-member-badge__role')
}

/**
 * Get the status a member's badge shows, for one who isn't a member yet or
 * any more: 'Invited', 'Requested' or 'Banned'. A confirmed member's badge
 * has none. Found by class: it's plain text.
 *
 * @param {Locator} memberBadgeLocator From getMemberBadge().
 *
 * @returns {Locator}
 */
const getMemberStatus = function(memberBadgeLocator) {
    return memberBadgeLocator.locator('.group-member-badge__status')
}

/**
 * Get the usernames of the members the list on the page shows, in its order,
 * from the links to their profiles. A value, read from the page.
 *
 * @param {Page} page
 *
 * @returns {Promise<string[]>}
 */
const getMemberUsernames = async function(page) {
    // By class, as getMemberLink() finds them.
    const links = await page.locator('.group-member-badge .group-member-badge__name a')
        .evaluateAll((shown) => shown.map((link) => link.getAttribute('href')))
    return links.map((link) => link.replace(/^\//, ''))
}

/**
 * Get the member list's search box.
 *
 * @param {Page} page
 * @param {string} name The list's link: 'Members', 'Banned Users', ...
 *
 * @returns {Locator}
 */
const getMemberSearchBox = function(page, name) {
    return page.getByRole('searchbox', { name: `Search ${getDescriptor(name)}`, exact: true })
}

/**
 * Search the member list on the page for `text`, and wait for it to show
 * what it finds: the members whose names are like it.
 *
 * @param {Page} page
 * @param {string} name The list's link: 'Members', 'Banned Users', ...
 * @param {string} text
 *
 * @returns {Promise<void>}
 */
const searchMembers = async function(page, name, text) {
    const searched = waitForMemberQuery(page, (query) => query.get('user[name]') === text)
    await getMemberSearchBox(page, name).fill(text)
    await searched
    await waitForMemberList(page, name)
}

/**
 * Clear the member list's search box, and wait for the list to show every
 * member again.
 *
 * @param {Page} page
 * @param {string} name The list's link: 'Members', 'Banned Users', ...
 *
 * @returns {Promise<void>}
 */
const clearMemberSearch = async function(page, name) {
    const cleared = waitForMemberQuery(page, (query) => ! query.has('user[name]'))
    await getMemberSearchBox(page, name).fill('')
    await cleared
    await waitForMemberList(page, name)
}

// ============================================================================
// A member's menu
// ============================================================================

// The actions on a member's menu, and the request each sends. All but
// accepting a request ask to be confirmed first.
const ACTIONS = {
    'Accept Request': { method: 'PATCH', confirmed: false },
    'Ban Member': { method: 'PATCH', confirmed: true },
    'Unban Member': { method: 'PATCH', confirmed: true },
    'Promote to Moderator': { method: 'PATCH', confirmed: true },
    'Promote to Admin': { method: 'PATCH', confirmed: true },
    'Demote to Member': { method: 'PATCH', confirmed: true },
    'Resign Moderator': { method: 'PATCH', confirmed: true },
    'Remove Member': { method: 'DELETE', confirmed: true },
    'Cancel Invite': { method: 'DELETE', confirmed: true },
    'Reject Request': { method: 'DELETE', confirmed: true }
}

/**
 * Get the button that opens the menu of actions on a member's badge. Only the
 * group's moderators have it, and not on an admin's badge.
 *
 * @param {Locator} memberBadgeLocator From getMemberBadge().
 *
 * @returns {Locator}
 */
const getMemberMenuButton = function(memberBadgeLocator) {
    return memberBadgeLocator.getByRole('button', { name: 'More options', exact: true })
}

/**
 * Get the actions on a member's menu ('Ban Member', 'Remove Member', ...),
 * once it's open.
 *
 * @param {Locator} memberBadgeLocator From getMemberBadge().
 *
 * @returns {Locator}
 */
const getMemberMenuItems = function(memberBadgeLocator) {
    return memberBadgeLocator.getByRole('menuitem')
}

/**
 * Open the menu of actions on a member's badge, if it isn't already.
 *
 * @param {Locator} memberBadgeLocator From getMemberBadge().
 *
 * @returns {Promise<void>}
 */
const openMemberMenu = async function(memberBadgeLocator) {
    const buttonLocator = getMemberMenuButton(memberBadgeLocator)
    if ( await buttonLocator.getAttribute('aria-expanded') !== 'true' ) {
        await buttonLocator.click()
    }
    await getMemberMenuItems(memberBadgeLocator).first().waitFor()
}

/**
 * Get the actions a member's menu offers, in its order. A value, read from
 * the page, with the menu opened to read it.
 *
 * @param {Locator} memberBadgeLocator From getMemberBadge().
 *
 * @returns {Promise<string[]>}
 */
const getMemberActions = async function(memberBadgeLocator) {
    await openMemberMenu(memberBadgeLocator)
    return (await getMemberMenuItems(memberBadgeLocator).allInnerTexts()).map((action) => action.trim())
}

/**
 * Get the confirmation an action on a member's menu asks for before it's
 * taken: 'Are you sure you want to ban Test User3?', ...
 *
 * @param {Locator} memberBadgeLocator From getMemberBadge().
 *
 * @returns {Locator}
 */
const getMemberActionDialog = function(memberBadgeLocator) {
    return memberBadgeLocator.getByRole('alertdialog')
}

/**
 * Choose `action` from a member's menu, without confirming it. Those that ask
 * to be confirmed (all but 'Accept Request') then show
 * getMemberActionDialog().
 *
 * @param {Locator} memberBadgeLocator From getMemberBadge().
 * @param {string} action 'Ban Member', 'Promote to Moderator', ...
 *
 * @returns {Promise<void>}
 */
const chooseMemberAction = async function(memberBadgeLocator, action) {
    if ( ! ( action in ACTIONS ) ) {
        throw new Error(`There's no member action '${action}': choose one of ${Object.keys(ACTIONS).join(', ')}.`)
    }
    await openMemberMenu(memberBadgeLocator)
    await memberBadgeLocator.getByRole('menuitem', { name: action, exact: true }).click()
}

/**
 * Take `action` on a member, from their badge's menu, confirming it if it
 * asks, and wait for it to be saved: the menu closes once it's done. An
 * action that removes the membership ('Remove Member', 'Cancel Invite',
 * 'Reject Request') takes the badge off the list too, once the list has
 * reloaded: this waits for that.
 *
 * Changing a membership doesn't reload the list: until the page is opened
 * again, the badge stays where it was, showing the member's new role or
 * status.
 *
 * @param {Locator} memberBadgeLocator From getMemberBadge().
 * @param {string} action 'Ban Member', 'Promote to Moderator', ...
 *
 * @returns {Promise<void>}
 */
const takeMemberAction = async function(memberBadgeLocator, action) {
    const page = memberBadgeLocator.page()
    await chooseMemberAction(memberBadgeLocator, action)

    const { method, confirmed } = ACTIONS[action]
    const saved = waitForMembershipChange(page, method)
    if ( confirmed ) {
        await getMemberActionDialog(memberBadgeLocator).getByRole('button', { name: 'Yes', exact: true }).click()
    }
    await saved

    if ( method === 'DELETE' ) {
        await memberBadgeLocator.waitFor({ state: 'detached' })
    } else {
        await getMemberMenuItems(memberBadgeLocator).first().waitFor({ state: 'hidden' })
    }
}

// ============================================================================
// Inviting friends
// ============================================================================

/**
 * Wait for the invitation page's list of friends to have loaded: its header
 * counts them ('0 Friends', '1 to 2 of 2 Friends') once it has them, and each
 * one's badge shows once their profile has loaded, after. It waits for the
 * list's request first, since until that's made, the list on the page is the
 * old one: call it before the action that makes the request, and await it
 * after.
 *
 * @param {Page} page
 * @param {Function} [matches] Given the request's query (URLSearchParams),
 * whether it's the one to wait for. Any, by default.
 *
 * @returns {Promise<void>}
 */
const waitForFriendList = async function(page, matches = () => true) {
    const response = await page.waitForResponse((response) => {
        const url = new URL(response.url())
        return response.request().method() === 'GET'
            && /\/user\/[^/]+\/relationships$/.test(url.pathname)
            && matches(url.searchParams)
    })
    if ( ! response.ok() ) {
        throw new Error(`Fetching the friends to invite failed: ${response.status()} ${await response.text()}`)
    }

    const headerLocator = page.getByText(/^(0 Friends|\d+ to \d+ of \d+ Friends)$/)
    await headerLocator.waitFor()
    await eventually(async () => {
        await checkListsLoaded(page)
        const range = /^(\d+) to (\d+)/.exec(await headerLocator.innerText())
        const expected = range === null ? 0 : Number(range[2]) - Number(range[1]) + 1
        // By class, as getFriendBadge() finds them.
        const shown = await page.locator('.user-badge').count()
        if ( shown < expected ) {
            throw new Error(`The list of friends shows ${shown} of the ${expected} its header counts.`)
        }
    })
}

/**
 * Open the page that invites the user's friends to the group, from the
 * "Invite Friends" button over its member lists, and wait for its list of
 * friends: the ones who aren't in the group, and haven't been invited to it
 * or asked to join.
 *
 * @param {Page} page A window on one of the group's member lists, as one of
 * its moderators.
 *
 * @returns {Promise<void>}
 */
const openInvitePage = async function(page) {
    const loaded = waitForFriendList(page)
    await page.getByRole('button', { name: 'Invite Friends', exact: true }).click()
    await page.waitForURL((url) => /^\/group\/[^/]+\/invite$/.test(url.pathname))
    await loaded
}

/**
 * Get `fixture`'s badge in the invitation page's list of friends, found by
 * the link to their profile. Found by class: a badge is a plain block of the
 * list, with no role or name.
 *
 * @param {Page|Locator} scope
 * @param {Object} fixture The friend, as getFixture() (or loginAs()'s
 * `fixture`) gives them.
 *
 * @returns {Locator}
 */
const getFriendBadge = function(scope, fixture) {
    const page = typeof scope.page === 'function' ? scope.page() : scope
    return scope.locator('.user-badge').filter({ has: page.locator(`a[href="/${fixture.username}"]`) })
}

/**
 * Get the "Invite" button on a friend's badge, on the invitation page. Once
 * they're invited, it goes.
 *
 * @param {Locator} friendBadgeLocator From getFriendBadge().
 *
 * @returns {Locator}
 */
const getInviteButton = function(friendBadgeLocator) {
    return friendBadgeLocator.getByRole('button', { name: 'Invite', exact: true })
}

/**
 * Search the invitation page's list of friends for `text`, and wait for it
 * to show what it finds: the friends whose names are like it.
 *
 * @param {Page} page A window on the invitation page.
 * @param {string} text
 *
 * @returns {Promise<void>}
 */
const searchFriends = async function(page, text) {
    const searched = waitForFriendList(page, (query) => query.get('user[name]') === text)
    await page.getByRole('searchbox', { name: 'Search Friends', exact: true }).fill(text)
    await searched
}

/**
 * Invite a friend to the group, from the "Invite" button on their badge on
 * the invitation page, and wait for the invitation to be saved and the
 * button to go.
 *
 * @param {Page} page A window on the invitation page.
 * @param {Object} fixture The friend, as getFixture() (or loginAs()'s
 * `fixture`) gives them.
 *
 * @returns {Promise<void>}
 */
const inviteFriend = async function(page, fixture) {
    const buttonLocator = getInviteButton(getFriendBadge(page, fixture))
    const invited = waitForMembershipChange(page, 'POST')
    await buttonLocator.click()
    await invited
    await buttonLocator.waitFor({ state: 'detached' })
}

module.exports = {
    getMemberListCount: getMemberListCount,
    waitForMemberQuery: waitForMemberQuery,
    waitForMemberList: waitForMemberList,
    openMemberList: openMemberList,
    getMemberBadge: getMemberBadge,
    getMemberLink: getMemberLink,
    getMemberRole: getMemberRole,
    getMemberStatus: getMemberStatus,
    getMemberUsernames: getMemberUsernames,
    getMemberSearchBox: getMemberSearchBox,
    searchMembers: searchMembers,
    clearMemberSearch: clearMemberSearch,

    getMemberMenuButton: getMemberMenuButton,
    getMemberMenuItems: getMemberMenuItems,
    openMemberMenu: openMemberMenu,
    getMemberActions: getMemberActions,
    getMemberActionDialog: getMemberActionDialog,
    chooseMemberAction: chooseMemberAction,
    takeMemberAction: takeMemberAction,

    waitForFriendList: waitForFriendList,
    openInvitePage: openInvitePage,
    getFriendBadge: getFriendBadge,
    getInviteButton: getInviteButton,
    searchFriends: searchFriends,
    inviteFriend: inviteFriend
}
