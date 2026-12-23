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
 * Query UserRelationship:
 * documentation/testing/test-cases/UserRelationship/query/
 *
 * Every case the integration tests don't cover: what a profile's Friends tab
 * shows, and to whom. The integration tests cover who may see it at each
 * privacy setting, at the API (UserRelationshipController/). User1 is the
 * Privacy user, whose privacy settings no other test relies on.
 *
 * Each test is tagged with every suite it's in (see ../../lib/suites.js):
 * all of them 'full-regression', and the Smoke Test's cases 'smoke-test'
 * too.
 ******************************************************************************/

const { describe, it, before, after, afterEach } = require('node:test')
const assert = require('node:assert/strict')

const { loginAs, logout } = require('../../../lib/authentication')
const { setViewFriendsPrivacy } = require('../../../lib/users')
const { makeFriends, clearRelationships } = require('../../../lib/relationships')

const { startBrowser, stopBrowser, openAs, cleanUp } = require('../../lib/browser')
const { checkSuite } = require('../../lib/suites')
const { openPage } = require('../../lib/app')
const userLib = require('../../lib/users')
const relationshipLib = require('../../lib/relationships')

describe('Query UserRelationship', function() {

    // API sessions, for setting up and cleaning up.
    let user1 = null
    let user2 = null
    let user3 = null

    // Everyone whose relationships the file sets up, to clear before and after.
    let everyone = []

    before(async function() {
        await startBrowser()

        user1 = await loginAs('user-privacy')
        user2 = await loginAs('user2')
        user3 = await loginAs('user3')
        everyone = [ user1, user2, user3 ]

        // User2 is User1's friend. User3 isn't.
        await clearRelationships(everyone)
        await makeFriends(user1.session, user1.user.id, user2.session, user2.user.id)
    })

    afterEach(async function(t) {
        await cleanUp(t)
        checkSuite(t)
    })

    after(async function() {
        await stopBrowser()

        if ( user1 ) await setViewFriendsPrivacy(user1.session, user1.user.id, user1.user.privacyViewFriends)
        if ( everyone.length > 0 ) await clearRelationships(everyone)

        for (const user of everyone) {
            await logout(user.session)
        }
    })

    it('As a user, setting "Who can see your friends?" to "Just You" hides my Friends tab from everyone else.', { tags: [ 'full-regression' ] }, async function() {
        const owner = await openAs('user-privacy')
        const friend = await openAs('user2')

        await openPage(owner.page, '/')
        await userLib.openAccountPage(owner.page, 'Privacy')
        await userLib.choosePrivacy(owner.page, 'Who can see your friends?', 'Just You')

        // User1 still sees their own friends...
        await userLib.openProfileFriends(owner.page, user1.user)
        assert.equal(await userLib.getUserBadge(owner.page, user2.user).count(), 1, `Expected User1 to see User2 in their own friends.`)

        // ...and User2, one of them, doesn't.
        await userLib.openProfileFriends(friend.page, user1.user)
        assert.equal(await userLib.getFriendsHiddenMessage(friend.page).count(), 1, `Expected User2 to be told they can't see User1's friends.`)
        assert.deepEqual(await userLib.getUserBadgeNames(friend.page), [], `Expected none of User1's friends.`)

        // Set to "Anyone", User2 does.
        await openPage(owner.page, '/')
        await userLib.openAccountPage(owner.page, 'Privacy')
        await userLib.choosePrivacy(owner.page, 'Who can see your friends?', 'Anyone')

        await userLib.openProfileFriends(friend.page, user1.user)
        assert.equal(await userLib.getFriendsHiddenMessage(friend.page).count(), 0, `Expected User2 to be able to see User1's friends.`)
        assert.equal(await userLib.getUserBadge(friend.page, user2.user).count(), 1, `Expected User2 in User1's friends.`)
    })

    it(`As a user, someone's Friends tab shows only their confirmed friends.`, { tags: [ 'full-regression' ] }, async function() {
        await setViewFriendsPrivacy(user1.session, user1.user.id, 'public')
        const requester = await openAs('user3')
        const viewer = await openAs('user2')

        const profileLocator = await relationshipLib.openProfileButtons(requester.page, user1.user)
        await relationshipLib.takeFriendAction(profileLocator, 'Add Friend')
        await relationshipLib.getRelationshipButton(profileLocator, 'Cancel').waitFor()

        // User2, User1's friend, is there, and User3, who's only asked to be,
        // isn't.
        await userLib.openProfileFriends(viewer.page, user1.user)
        assert.equal(await userLib.getUserBadge(viewer.page, user2.user).count(), 1, `Expected User2 in User1's friends.`)
        assert.equal(await userLib.getUserBadge(viewer.page, user3.user).count(), 0, `Expected User3 not to be in User1's friends.`)
    })
})
