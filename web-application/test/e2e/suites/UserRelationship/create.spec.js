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
 * Create UserRelationship:
 * documentation/testing/test-cases/UserRelationship/create/
 *
 * Every case the integration tests don't cover: sending friend requests, and
 * blocking people. Two people adding each other at the same moment is only
 * covered in part (see its test).
 *
 * Each test starts with none of its users related, and sets up what it needs.
 *
 * Each test is tagged with every suite it's in (see ../../lib/suites.js):
 * all of them 'full-regression', and the Smoke Test's cases 'smoke-test'
 * too.
 ******************************************************************************/

const { describe, it, before, beforeEach, after, afterEach } = require('node:test')
const assert = require('node:assert/strict')

const { loginAs } = require('../../../lib/authentication')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../lib/testUsers')
const { patchUser } = require('../../../lib/users')
const { makeFriends, sendFriendRequest, clearRelationships } = require('../../../lib/relationships')
const { getFixture } = require('../../../lib/fixtures')

const { startBrowser, stopBrowser, openAs, cleanUp } = require('../../lib/browser')
const { checkSuite } = require('../../lib/suites')
const { getUnreadNotifications, markNotificationsRead, waitForNotification } = require('../../lib/app')
const userLib = require('../../lib/users')
const relationshipLib = require('../../lib/relationships')
const { eventually } = require('../../lib/wait')

describe('Create UserRelationship', function() {

    // API sessions, for setting up and cleaning up.
    let user1 = null
    let user2 = null
    let user3 = null
    let user4 = null
    let user5 = null
    let user6 = null

    // Everyone whose relationships the tests change, to clear before each
    // test.
    let everyone = []

    before(async function() {
        await startBrowser()

        await createSuiteUsers({
            'user1': { name: 'Test User1' },
            'user2': { name: 'Test User2' },
            'user3': { name: 'Test User3' },
            'user4': { name: 'Test User4' },
            'user5': { name: 'Test User5' },
            'user6': { name: 'Test User6' },
            'user-site-moderator': { name: 'Test User Site Moderator', siteRole: 'moderator' }
        })

        user1 = await loginAs('user1')
        user2 = await loginAs('user2')
        user3 = await loginAs('user3')
        user4 = await loginAs('user4')
        user5 = await loginAs('user5')
        user6 = await loginAs('user6')
        everyone = [ user1, user2, user3, user4, user5, user6 ]

        // Anyone can see their mutual friends with User1.
        await patchUser(user1.session, user1.user.id, { id: user1.user.id, privacyViewMutualFriends: 'public' })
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
        await deleteSuiteUsers()
    })

    /**
     * Assert that a profile, or a user's badge, offers the friend and block
     * buttons in `expected`, and no others.
     *
     * @param {Locator} scopeLocator
     * @param {string[]} expected   Their names, in order.
     *
     * @returns {Promise<void>}
     */
    const assertOffers = async function(scopeLocator, expected) {
        await eventually(async () => assert.deepEqual(await relationshipLib.getRelationshipButtonNames(scopeLocator), expected))
    }

    it('As a user, I can send a friend request.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const requester = await openAs('user1')
        const recipient = await openAs('user2')
        await markNotificationsRead(recipient.page)

        // User1 sends it, and User2's profile offers to cancel it...
        const user2ProfileLocator = await relationshipLib.openProfileButtons(requester.page, user2.user)
        await assertOffers(user2ProfileLocator, [ 'Add Friend', 'Block' ])
        await relationshipLib.takeFriendAction(user2ProfileLocator, 'Add Friend')
        await assertOffers(user2ProfileLocator, [ 'Cancel', 'Block' ])

        // ...as do User1's Requests.
        await userLib.openUserList(requester.page, '/friends/requests', 'Requests')
        const user2BadgeLocator = userLib.getUserBadge(requester.page, user2.user)
        assert.equal(await user2BadgeLocator.count(), 1, `Expected the request in User1's Requests.`)
        await assertOffers(user2BadgeLocator, [ 'Cancel' ])

        // User2 is told of it, and can answer it from their Requests and from
        // User1's profile.
        const notificationLocator = getUnreadNotifications(recipient.page, relationshipLib.requestNotificationText(user1.fixture))
        await waitForNotification(recipient.page, notificationLocator)
        assert.equal(await notificationLocator.count(), 1, `Expected one notification of the request.`)

        await userLib.openUserList(recipient.page, '/friends/requests', 'Requests')
        const user1BadgeLocator = userLib.getUserBadge(recipient.page, user1.user)
        assert.equal(await user1BadgeLocator.count(), 1, `Expected the request in User2's Requests.`)
        await assertOffers(user1BadgeLocator, [ 'Accept', 'Reject' ])

        const user1ProfileLocator = await relationshipLib.openProfileButtons(recipient.page, user1.user)
        await assertOffers(user1ProfileLocator, [ 'Accept', 'Reject', 'Block' ])

        // User1 cancels it, and it's gone from the profile and from both
        // their Requests.
        await relationshipLib.openProfileButtons(requester.page, user2.user)
        await relationshipLib.takeFriendAction(user2ProfileLocator, 'Cancel')
        await assertOffers(user2ProfileLocator, [ 'Add Friend', 'Block' ])

        await userLib.openUserList(requester.page, '/friends/requests', 'Requests')
        assert.equal(await user2BadgeLocator.count(), 0, `Expected the request gone from User1's Requests.`)
        await userLib.openUserList(recipient.page, '/friends/requests', 'Requests')
        assert.equal(await user1BadgeLocator.count(), 0, `Expected the request gone from User2's Requests.`)
    })

    // Both windows are open before either adds the other, so neither knows of
    // the other's request, but User1's reaches the server first. When both
    // reach it together, it can keep two requests and confirm neither: see
    // documentation/issues/UserRelationship/bug/friend-requests-sent-at-the-same-moment-arent-confirmed.md.
    it('As two users, we can simultaneously add each other and the request is auto-approved.', { tags: [ 'full-regression' ] }, async function() {
        const first = await openAs('user1')
        const second = await openAs('user2')

        const user2ProfileLocator = await relationshipLib.openProfileButtons(first.page, user2.user)
        const user1ProfileLocator = await relationshipLib.openProfileButtons(second.page, user1.user)
        await assertOffers(user2ProfileLocator, [ 'Add Friend', 'Block' ])
        await assertOffers(user1ProfileLocator, [ 'Add Friend', 'Block' ])

        await relationshipLib.takeFriendAction(user2ProfileLocator, 'Add Friend')
        await relationshipLib.takeFriendAction(user1ProfileLocator, 'Add Friend')

        // They're friends, without either accepting: User2's window says so,
        // and User1's does once it's opened again.
        await assertOffers(user1ProfileLocator, [ 'Remove', 'Block' ])
        await relationshipLib.openProfileButtons(first.page, user2.user)
        await assertOffers(user2ProfileLocator, [ 'Remove', 'Block' ])

        await userLib.openUserList(first.page, '/friends', 'Friends')
        assert.equal(await userLib.getUserBadge(first.page, user2.user).count(), 1, `Expected User2 in User1's friends.`)
        await userLib.openUserList(second.page, '/friends', 'Friends')
        assert.equal(await userLib.getUserBadge(second.page, user1.user).count(), 1, `Expected User1 in User2's friends.`)

        // Neither has a request left over.
        await userLib.openUserList(first.page, '/friends/requests', 'Requests')
        assert.equal(await userLib.getUserBadge(first.page, user2.user).count(), 0, `Expected no request between them in User1's Requests.`)
        await userLib.openUserList(second.page, '/friends/requests', 'Requests')
        assert.equal(await userLib.getUserBadge(second.page, user1.user).count(), 0, `Expected no request between them in User2's Requests.`)
    })

    describe('Friend requests', function() {

        it(`As a user, the Requests page shows the friend requests I've sent and received.`, { tags: [ 'full-regression' ] }, async function() {
            const user1Window = await openAs('user1')
            const user6Window = await openAs('user6')

            const user5ProfileLocator = await relationshipLib.openProfileButtons(user1Window.page, user5.user)
            await relationshipLib.takeFriendAction(user5ProfileLocator, 'Add Friend')
            const user1ProfileLocator = await relationshipLib.openProfileButtons(user6Window.page, user1.user)
            await relationshipLib.takeFriendAction(user1ProfileLocator, 'Add Friend')

            // The one User1 sent, to cancel, and the one they received, to
            // answer.
            await userLib.openUserList(user1Window.page, '/friends/requests', 'Requests')
            const sentLocator = userLib.getUserBadge(user1Window.page, user5.user)
            const receivedLocator = userLib.getUserBadge(user1Window.page, user6.user)
            assert.equal(await sentLocator.count(), 1, `Expected the request User1 sent User5.`)
            assert.equal(await receivedLocator.count(), 1, `Expected the request User6 sent User1.`)
            await assertOffers(sentLocator, [ 'Cancel' ])
            await assertOffers(receivedLocator, [ 'Accept', 'Reject' ])
        })
    })

    describe('Blocking', function() {

        it('As a user, I can block someone from their profile, after confirming.', { tags: [ 'full-regression' ] }, async function() {
            const blocker = await openAs('user1')
            const blocked = await openAs('user5')

            // Before: User5 can see User1's profile.
            await userLib.openProfile(blocked.page, user1.user)
            assert.equal(await userLib.getProfile(blocked.page, user1.user).count(), 1, `Expected User5 to see User1's profile.`)

            // It asks, and says what blocking does.
            const profileLocator = await relationshipLib.openProfileButtons(blocker.page, user5.user)
            await relationshipLib.getRelationshipButton(profileLocator, 'Block').click()
            const dialogLocator = relationshipLib.getBlockDialog(blocker.page, user5.fixture)
            await dialogLocator.waitFor()
            assert.match(await dialogLocator.innerText(), /see or interact with any of your posts, including your public posts/)

            // Cancel: User5 isn't blocked.
            await dialogLocator.getByRole('button', { name: 'Cancel', exact: true }).click()
            await dialogLocator.waitFor({ state: 'detached' })
            await assertOffers(profileLocator, [ 'Add Friend', 'Block' ])
            await relationshipLib.openProfileButtons(blocker.page, user5.user)
            await assertOffers(profileLocator, [ 'Add Friend', 'Block' ])

            // Yes: they are.
            await relationshipLib.blockFromProfile(profileLocator, user5.fixture)
            await assertOffers(profileLocator, [ 'Unblock' ])

            // User5 can't see User1's profile any more.
            await userLib.openProfile(blocked.page, user1.user)
            assert.equal(await userLib.getNotFoundError(blocked.page).count(), 1, `Expected User1's profile not to be found.`)
            assert.equal(await userLib.getProfile(blocked.page, user1.user).count(), 0)
        })

        it('As a user, blocking someone who sent me a friend request replaces the request.', { tags: [ 'full-regression' ] }, async function() {
            await sendFriendRequest(user6.session, user6.user.id, user1.user.id)
            const blocker = await openAs('user1')
            const requester = await openAs('user6')

            // Before: it's in both their Requests.
            await userLib.openUserList(blocker.page, '/friends/requests', 'Requests')
            assert.equal(await userLib.getUserBadge(blocker.page, user6.user).count(), 1, `Expected User6's request in User1's Requests.`)
            await userLib.openUserList(requester.page, '/friends/requests', 'Requests')
            assert.equal(await userLib.getUserBadge(requester.page, user1.user).count(), 1, `Expected the request in User6's Requests.`)

            const profileLocator = await relationshipLib.openProfileButtons(blocker.page, user6.user)
            await assertOffers(profileLocator, [ 'Accept', 'Reject', 'Block' ])
            await relationshipLib.blockFromProfile(profileLocator, user6.fixture)
            await assertOffers(profileLocator, [ 'Unblock' ])

            // It's gone from both.
            await userLib.openUserList(blocker.page, '/friends/requests', 'Requests')
            assert.equal(await userLib.getUserBadge(blocker.page, user6.user).count(), 0, `Expected User6's request gone from User1's Requests.`)
            await userLib.openUserList(requester.page, '/friends/requests', 'Requests')
            assert.equal(await userLib.getUserBadge(requester.page, user1.user).count(), 0, `Expected the request gone from User6's Requests.`)
        })

        it('As a user, blocking a friend removes the friendship and our mutual friends.', { tags: [ 'full-regression' ] }, async function() {
            // User3 is friends with User1 and User4, who aren't friends.
            await makeFriends(user1.session, user1.user.id, user3.session, user3.user.id)
            await makeFriends(user3.session, user3.user.id, user4.session, user4.user.id)
            const blocker = await openAs('user1')
            const viewer = await openAs('user4')

            // User4 sees User3 as a mutual friend with User1.
            const user1ProfileLocator = await relationshipLib.waitForMutualFriends(viewer.page, user1.user, 1)
            assert.equal(await userLib.getMutualFriendsLink(user1ProfileLocator).innerText(), '1 mutual friend')
            const dialogLocator = await relationshipLib.openMutualFriends(user1ProfileLocator)
            await eventually(async () => assert.deepEqual(await relationshipLib.getMutualFriendNames(dialogLocator), [ user3.fixture.name ]))

            // User1 blocks User3, a friend until then.
            await userLib.openUserList(blocker.page, '/friends', 'Friends')
            assert.equal(await userLib.getUserBadge(blocker.page, user3.user).count(), 1, `Expected User3 in User1's friends.`)
            const user3ProfileLocator = await relationshipLib.openProfileButtons(blocker.page, user3.user)
            await relationshipLib.blockFromProfile(user3ProfileLocator, user3.fixture)
            await assertOffers(user3ProfileLocator, [ 'Unblock' ])

            await userLib.openUserList(blocker.page, '/friends', 'Friends')
            assert.equal(await userLib.getUserBadge(blocker.page, user3.user).count(), 0, `Expected User3 gone from User1's friends.`)

            // User4 has no mutual friends with User1 any more.
            await relationshipLib.waitForMutualFriends(viewer.page, user1.user, 0)
            assert.equal(await userLib.getMutualFriendsLink(user1ProfileLocator).count(), 0, `Expected no mutual friends on User1's profile.`)
        })

        it(`As a user, I'm not offered "Block" on a site moderator's profile.`, { tags: [ 'full-regression' ] }, async function() {
            const { page } = await openAs('user1')

            // User1 could ask them to be friends, but not block them...
            const moderatorProfileLocator = await relationshipLib.openProfileButtons(page, getFixture('user-site-moderator'))
            await assertOffers(moderatorProfileLocator, [ 'Add Friend' ])

            // ...as they could anyone else.
            const user2ProfileLocator = await relationshipLib.openProfileButtons(page, user2.user)
            await assertOffers(user2ProfileLocator, [ 'Add Friend', 'Block' ])
        })
    })
})
