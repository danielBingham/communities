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
 * privacy setting, at the API (UserRelationshipController/). The tests change
 * User1's privacy settings, so each has a User1 of its own.
 *
 * Each test is tagged with every suite it's in (see ../../lib/suites.js):
 * all of them 'full-regression', and the Smoke Test's cases 'smoke-test'
 * too.
 ******************************************************************************/

const { describe, it, before, after, afterEach } = require('node:test')
const assert = require('node:assert/strict')

const { loginAs } = require('../../../lib/authentication')
const { createSuiteUsers, deleteSuiteUsers, createTestUsers } = require('../../../lib/testUsers')
const { setViewFriendsPrivacy } = require('../../../lib/users')
const { makeFriends } = require('../../../lib/relationships')

const { startBrowser, stopBrowser, openAs, cleanUp } = require('../../lib/browser')
const { checkSuite } = require('../../lib/suites')
const { openPage } = require('../../lib/app')
const userLib = require('../../lib/users')
const relationshipLib = require('../../lib/relationships')

describe('Query UserRelationship', function() {

    // An API session, for setting up.
    let user2 = null

    before(async function() {
        await startBrowser()

        await createSuiteUsers({
            'user2': { name: 'Test User2' },
            'user3': { name: 'Test User3' }
        })

        user2 = await loginAs('user2')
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
     * Create the test's User1, and make User2 their friend. User3 isn't.
     *
     * @param {TestContext} t The test's context.
     *
     * @returns {Promise<Object>} User1, as loginAs() returns them.
     */
    const createUser1 = async function(t) {
        await createTestUsers(t, { 'user1': { name: 'Test User1' } })
        const user1 = await loginAs('user1')
        await makeFriends(user1.session, user1.user.id, user2.session, user2.user.id)
        return user1
    }

    it('As a user, setting "Who can see your friends?" to "Just You" hides my Friends tab from everyone else.', { tags: [ 'full-regression' ] }, async function(t) {
        const user1 = await createUser1(t)
        const owner = await openAs('user1')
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

    it(`As a user, someone's Friends tab shows only their confirmed friends.`, { tags: [ 'full-regression' ] }, async function(t) {
        const user1 = await createUser1(t)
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
        assert.equal(await userLib.getUserBadge(viewer.page, requester.fixture).count(), 0, `Expected User3 not to be in User1's friends.`)
    })
})
