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
 * Delete PostSubscription:
 * documentation/testing/test-cases/PostSubscription/delete/
 *
 * Every case but the permission matrix: unsubscribing from a post you
 * created, commented on or subscribed to, and no longer being notified of
 * comments on it.
 *
 * Each test ends by checking that a user wasn't notified of a comment. The
 * worker sends all of a comment's notifications together, so each first waits
 * for someone else, who should be, to be notified of it: then the user's
 * would be there too.
 *
 * Each test is tagged with every suite it's in (see ../../lib/suites.js):
 * all of them 'full-regression', and the Smoke Test's cases 'smoke-test'
 * too.
 ******************************************************************************/

const { describe, it, before, after, afterEach } = require('node:test')
const assert = require('node:assert/strict')

const { loginAs, logout } = require('../../../lib/authentication')
const { createPost, deleteAllPostsForUser } = require('../../../lib/posts')
const { subscribeToPost } = require('../../../lib/postSubscriptions')
const { makeFriends, clearRelationships } = require('../../../lib/relationships')

const { startBrowser, stopBrowser, openAs, cleanUp } = require('../../lib/browser')
const { checkSuite } = require('../../lib/suites')
const { getNotifications, openNotifications, waitForNotification } = require('../../lib/app')
const postLib = require('../../lib/posts')
const commentLib = require('../../lib/comments')
const subscriptionLib = require('../../lib/postSubscriptions')
const { eventually } = require('../../lib/wait')

describe('Delete PostSubscription', function() {

    // API sessions, for setting up and cleaning up.
    let user1 = null
    let user2 = null
    let user3 = null

    before(async function() {
        await startBrowser()

        user1 = await loginAs('user1')
        user2 = await loginAs('user2')
        user3 = await loginAs('user3')

        // User2 is User1's friend, and User3 is User2's friend, but not
        // User1's.
        await clearRelationships([ user1, user2, user3 ])
        await makeFriends(user1.session, user1.user.id, user2.session, user2.user.id)
        await makeFriends(user2.session, user2.user.id, user3.session, user3.user.id)

        await deleteAllPostsForUser(user1.session, user1.user.id)
    })

    afterEach(async function(t) {
        await cleanUp(t)
        checkSuite(t)
    })

    after(async function() {
        await stopBrowser()

        // Deleting the posts deletes their comments and subscriptions.
        if ( user1 ) await deleteAllPostsForUser(user1.session, user1.user.id)
        if ( user1 && user2 && user3 ) await clearRelationships([ user1, user2, user3 ])

        for (const user of [ user1, user2, user3 ]) {
            if ( user ) await logout(user.session)
        }
    })

    /**
     * Make a public post of `author`'s, through the API.
     *
     * @param {Object} author Who to post as, as loginAs() returns them:
     * `{ session, user, fixture }`.
     * @param {string} label What the post says, made unique with
     * postLib.uniqueText().
     *
     * @returns {Promise<Post>}
     */
    const createPublicPost = async function(author, label) {
        return await createPost(author.session, author.user.id, {
            visibility: 'public',
            content: postLib.uniqueText(label)
        })
    }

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

    /**
     * Wait for a user subscribed to a post that isn't theirs to be notified of
     * a comment on it.
     *
     * @param {Page} page A window of the subscriber's.
     * @param {Object} commenter Who commented, as loginAs() returns them:
     * `{ session, user, fixture }`.
     * @param {string} text What they commented.
     * @param {Post} post
     *
     * @returns {Promise<void>}
     */
    const waitForSubscriberNotified = async function(page, commenter, text, post) {
        await waitForNotification(page, getNotifications(page, commentLib.subscriberNotificationText({
            commenter: commenter.fixture.name, comment: text, post: post.content
        })))
    }

    it('As a user, I stop being notified when I unsubscribe from a post I created.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const post = await createPublicPost(user1, 'A post of my own')
        const text = postLib.uniqueText('Hi')
        const author = await openAs('user1')
        const commenter = await openAs('user2')
        const witness = await openAs('user3')

        // User3 is subscribed too, and stays subscribed.
        await subscribeToPost(user3.session, user3.user.id, post.id)

        // User1 is subscribed from creating the post, and unsubscribes.
        const postLocator = await subscriptionLib.openPost(author.page, user1, post)
        await assertOffers(postLocator, 'Unsubscribe')
        await postLib.unsubscribeFromPost(postLocator)
        await assertOffers(postLocator, 'Subscribe')

        // User2 comments. User3 is notified...
        await commentLib.commentOn(await subscriptionLib.openPost(commenter.page, user1, post), text)
        await waitForSubscriberNotified(witness.page, user2, text, post)

        // ...and User1 isn't.
        await openNotifications(author.page)
        assert.equal(await subscriptionLib.getNotificationsOfComment(author.page, text).count(), 0,
            `Expected User1 not to be notified of the comment.`)
    })

    it('As a user, I stop being notified when I unsubscribe from a post I commented on.', { tags: [ 'full-regression' ] }, async function() {
        const post = await createPublicPost(user1, 'A post to comment on')
        const text = postLib.uniqueText('Yo')
        const author = await openAs('user1')
        const commenter = await openAs('user2')
        const witness = await openAs('user3')

        // User2 comments, which subscribes them, and unsubscribes.
        const postLocator = await subscriptionLib.openPost(commenter.page, user1, post)
        await commentLib.commentOn(postLocator, postLib.uniqueText('Hi'))
        await assertOffers(postLocator, 'Unsubscribe')
        await postLib.unsubscribeFromPost(postLocator)
        await assertOffers(postLocator, 'Subscribe')

        // User3 is subscribed, and stays subscribed.
        await subscribeToPost(user3.session, user3.user.id, post.id)

        // User1 comments on their own post. User3 is notified...
        await commentLib.commentOn(await subscriptionLib.openPost(author.page, user1, post), text)
        await waitForSubscriberNotified(witness.page, user1, text, post)

        // ...and User2 isn't.
        await openNotifications(commenter.page)
        assert.equal(await subscriptionLib.getNotificationsOfComment(commenter.page, text).count(), 0,
            `Expected User2 not to be notified of the comment.`)
    })

    it('As a user, I stop being notified when I unsubscribe from a post I subscribed to.', { tags: [ 'full-regression' ] }, async function() {
        const post = await createPublicPost(user1, 'A post to subscribe to')
        const first = postLib.uniqueText('1st')
        const second = postLib.uniqueText('2nd')
        const author = await openAs('user1')
        const commenter = await openAs('user2')
        const subscriber = await openAs('user3')

        // User3 subscribes, and is notified of User2's comment.
        await postLib.subscribeToPost(await subscriptionLib.openPost(subscriber.page, user1, post))
        const commentersPostLocator = await subscriptionLib.openPost(commenter.page, user1, post)
        await commentLib.commentOn(commentersPostLocator, first)
        await waitForSubscriberNotified(subscriber.page, user2, first, post)

        // User3 unsubscribes.
        const postLocator = await subscriptionLib.openPost(subscriber.page, user1, post)
        await postLib.unsubscribeFromPost(postLocator)
        await assertOffers(postLocator, 'Subscribe')

        // User2 comments again. User1, whose post it is, is notified...
        await commentLib.commentOn(commentersPostLocator, second)
        await waitForNotification(author.page, getNotifications(author.page, commentLib.authorNotificationText({
            commenter: user2.fixture.name, comment: second, post: post.content
        })))

        // ...and User3 isn't: they only have the notification from before.
        await openNotifications(subscriber.page)
        assert.equal(await subscriptionLib.getNotificationsOfComment(subscriber.page, first).count(), 1,
            `Expected User3's notification of the comment made while they were subscribed.`)
        assert.equal(await subscriptionLib.getNotificationsOfComment(subscriber.page, second).count(), 0,
            `Expected User3 not to be notified of the comment made once they'd unsubscribed.`)
    })
})
