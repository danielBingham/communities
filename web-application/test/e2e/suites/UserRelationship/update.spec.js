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
 * Update UserRelationship:
 * documentation/testing/test-cases/UserRelationship/update/
 *
 * Every case: accepting friend requests, and what follows from it.
 *
 * Each test starts with none of its users related, and sets up what it needs.
 *
 * Each test is tagged with every suite it's in (see ../../lib/suites.js):
 * all of them 'full-regression', and the Smoke Test's cases 'smoke-test'
 * too.
 ******************************************************************************/

const { describe, it, before, beforeEach, after, afterEach } = require('node:test')
const assert = require('node:assert/strict')

const { loginAs, logout } = require('../../../lib/authentication')
const { patchUser } = require('../../../lib/users')
const { makeFriends, clearRelationships } = require('../../../lib/relationships')

const { startBrowser, stopBrowser, openAs, cleanUp } = require('../../lib/browser')
const { checkSuite } = require('../../lib/suites')
const { getUnreadNotifications, markNotificationsRead, waitForNotification } = require('../../lib/app')
const userLib = require('../../lib/users')
const relationshipLib = require('../../lib/relationships')
const { eventually } = require('../../lib/wait')

describe('Update UserRelationship', function() {

    // API sessions, for setting up and cleaning up.
    let user1 = null
    let user2 = null
    let user3 = null

    // Everyone whose relationships the tests change, to clear before each
    // test and after the last.
    let everyone = []

    before(async function() {
        await startBrowser()

        user1 = await loginAs('user1')
        user2 = await loginAs('user2')
        user3 = await loginAs('user3')
        everyone = [ user1, user2, user3 ]

        // Anyone can see their mutual friends with User3.
        await patchUser(user3.session, user3.user.id, { id: user3.user.id, privacyViewMutualFriends: 'public' })
    })

    beforeEach(async function() {
        await clearRelationships(everyone)
    })

    afterEach(async function(t) {
        await cleanUp(t)
        checkSuite(t)
    })

    after(async function() {
        await stopBrowser()

        if ( user3 ) {
            await patchUser(user3.session, user3.user.id, { id: user3.user.id, privacyViewMutualFriends: user3.user.privacyViewMutualFriends })
        }
        if ( everyone.length > 0 ) await clearRelationships(everyone)

        for (const user of everyone) {
            await logout(user.session)
        }
    })

    /**
     * Assert that a profile offers the friend and block buttons in
     * `expected`, and no others.
     *
     * @param {Locator} profileLocator
     * @param {string[]} expected   Their names, in order.
     *
     * @returns {Promise<void>}
     */
    const assertOffers = async function(profileLocator, expected) {
        await eventually(async () => assert.deepEqual(await relationshipLib.getRelationshipButtonNames(profileLocator), expected))
    }

    /**
     * As `requester`, send `recipient` a friend request from their profile.
     *
     * @param {Page} page A window of the requester's.
     * @param {Object} recipient As loginAs() returns them.
     *
     * @returns {Promise<void>}
     */
    const sendRequest = async function(page, recipient) {
        const profileLocator = await relationshipLib.openProfileButtons(page, recipient.user)
        await relationshipLib.takeFriendAction(profileLocator, 'Add Friend')
    }

    /**
     * Accept the friend request `requester` sent, from their profile.
     *
     * @param {Page} page A window of the recipient's.
     * @param {Object} requester As loginAs() returns them.
     *
     * @returns {Promise<Locator>} The requester's profile.
     */
    const acceptRequest = async function(page, requester) {
        const profileLocator = await relationshipLib.openProfileButtons(page, requester.user)
        await relationshipLib.takeFriendAction(profileLocator, 'Accept')
        return profileLocator
    }

    it('As a user, I can accept a friend request and later remove the friend.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const requester = await openAs('user1')
        const recipient = await openAs('user2')

        // Accepted, User1's in User2's friends.
        await sendRequest(requester.page, user2)
        const profileLocator = await acceptRequest(recipient.page, user1)
        await assertOffers(profileLocator, [ 'Remove', 'Block' ])

        const badgeLocator = userLib.getUserBadge(recipient.page, user1.user)
        await userLib.openUserList(recipient.page, '/friends', 'Friends')
        assert.equal(await badgeLocator.count(), 1, `Expected User1 in User2's friends.`)
        await userLib.openUserList(recipient.page, '/friends/requests', 'Requests')
        assert.equal(await badgeLocator.count(), 0, `Expected User1's request gone from User2's Requests.`)

        // Removed, they're not.
        await relationshipLib.openProfileButtons(recipient.page, user1.user)
        await relationshipLib.takeFriendAction(profileLocator, 'Remove')
        await assertOffers(profileLocator, [ 'Add Friend', 'Block' ])

        await userLib.openUserList(recipient.page, '/friends', 'Friends')
        assert.equal(await badgeLocator.count(), 0, `Expected User1 gone from User2's friends.`)
    })

    it(`As a user, I'm notified when my friend request is accepted.`, { tags: [ 'full-regression' ] }, async function() {
        const requester = await openAs('user1')
        const recipient = await openAs('user2')
        await markNotificationsRead(requester.page)

        await sendRequest(requester.page, user2)
        await acceptRequest(recipient.page, user1)

        const notificationLocator = getUnreadNotifications(requester.page, relationshipLib.acceptedNotificationText(user2.fixture))
        await waitForNotification(requester.page, notificationLocator)
        assert.equal(await notificationLocator.count(), 1, `Expected one notification that User2 accepted.`)

        // It opens User2's profile.
        await notificationLocator.click()
        await requester.page.waitForURL((url) => url.pathname === `/${user2.user.username}`)
        const profileLocator = userLib.getProfile(requester.page, user2.user)
        await userLib.getProfileName(profileLocator).waitFor()
        assert.equal((await userLib.getProfileName(profileLocator).innerText()).trim(), user2.fixture.name)
    })

    it('As a user, accepting a friend request adds our mutual friends.', { tags: [ 'full-regression' ] }, async function() {
        await makeFriends(user2.session, user2.user.id, user3.session, user3.user.id)
        const requester = await openAs('user1')
        const recipient = await openAs('user2')

        // Until User2 accepts, User1 and User3 have no friends in common.
        await sendRequest(requester.page, user2)
        const profileLocator = await relationshipLib.openProfileButtons(requester.page, user3.user)
        assert.equal(await userLib.getMutualFriendsLink(profileLocator).count(), 0, `Expected no mutual friends on User3's profile.`)

        // Then they have User2.
        await acceptRequest(recipient.page, user1)
        await relationshipLib.waitForMutualFriends(requester.page, user3.user, 1)
        assert.equal(await userLib.getMutualFriendsLink(profileLocator).innerText(), '1 mutual friend')
        const dialogLocator = await relationshipLib.openMutualFriends(profileLocator)
        await eventually(async () => assert.deepEqual(await relationshipLib.getMutualFriendNames(dialogLocator), [ user2.fixture.name ]))
    })
})
