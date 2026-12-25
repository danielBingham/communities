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
 * Read PostSubscription:
 * documentation/testing/test-cases/PostSubscription/read/
 *
 * Every case that can be reached through the UI: whether a post's menu offers
 * "Subscribe" or "Unsubscribe". Those that request a subscription from the
 * API, which the UI gives no way to do, are run by hand, as is the
 * permission matrix.
 *
 * Each test is tagged with every suite it's in (see ../../lib/suites.js):
 * all of them 'full-regression', and the Smoke Test's cases 'smoke-test'
 * too.
 ******************************************************************************/

const { describe, it, before, after, afterEach } = require('node:test')
const assert = require('node:assert/strict')

const { loginAs } = require('../../../lib/authentication')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../lib/testUsers')
const { createPost } = require('../../../lib/posts')

const { startBrowser, stopBrowser, openAs, cleanUp } = require('../../lib/browser')
const { checkSuite } = require('../../lib/suites')
const postLib = require('../../lib/posts')
const subscriptionLib = require('../../lib/postSubscriptions')
const { eventually } = require('../../lib/wait')

describe('Read PostSubscription', function() {

    // An API session, for setting up.
    let user1 = null

    before(async function() {
        await startBrowser()

        // None of them are friends: User2 and User3 see User1's posts because
        // they're public.
        await createSuiteUsers({
            'user1': { name: 'Test User1' },
            'user2': { name: 'Test User2' },
            'user3': { name: 'Test User3' }
        })

        user1 = await loginAs('user1')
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
     * Assert which of "Subscribe" and "Unsubscribe" a post's menu offers.
     *
     * @param {Locator} postLocator The post, from subscriptionLib.openPost().
     * @param {string} expected 'Subscribe' or 'Unsubscribe'.
     *
     * @returns {Promise<void>}
     */
    const assertOffers = async function(postLocator, expected) {
        await postLib.openPostMenu(postLocator)
        await eventually(async () => assert.deepEqual(await subscriptionLib.getSubscriptionOptions(postLocator), [ expected ]))
    }

    it(`As a user, the post menu shows whether I'm subscribed.`, { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const post = await createPost(user1.session, user1.user.id, { visibility: 'public', content: postLib.uniqueText('A post to subscribe to') })
        const { page } = await openAs('user2')

        let postLocator = await subscriptionLib.openPost(page, user1, post)
        await assertOffers(postLocator, 'Subscribe')

        // Subscribe, and load the page again.
        await postLib.subscribeToPost(postLocator)
        postLocator = await subscriptionLib.openPost(page, user1, post)
        await assertOffers(postLocator, 'Unsubscribe')

        // Unsubscribe, and load the page again.
        await postLib.unsubscribeFromPost(postLocator)
        postLocator = await subscriptionLib.openPost(page, user1, post)
        await assertOffers(postLocator, 'Subscribe')
    })

    it('As a user, my subscription to a post is my own.', { tags: [ 'full-regression' ] }, async function() {
        const post = await createPost(user1.session, user1.user.id, { visibility: 'public', content: postLib.uniqueText('A post to subscribe to') })
        const subscriber = await openAs('user2')
        const other = await openAs('user3')

        // User2 subscribes.
        const subscribersPostLocator = await subscriptionLib.openPost(subscriber.page, user1, post)
        await postLib.subscribeToPost(subscribersPostLocator)
        await assertOffers(subscribersPostLocator, 'Unsubscribe')

        // User3 still isn't subscribed.
        const othersPostLocator = await subscriptionLib.openPost(other.page, user1, post)
        await assertOffers(othersPostLocator, 'Subscribe')
    })
})
