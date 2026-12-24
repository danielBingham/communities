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
 * Create PostSubscription:
 * documentation/testing/test-cases/PostSubscription/create/
 *
 * Every case but the permission matrix: being subscribed by creating a post,
 * by commenting on one, and by choosing "Subscribe", and the notifications
 * that follow.
 *
 * Each test has a post of its own. Unless creating it is part of what's
 * tested, it's made through the API (../../../lib/posts.js).
 *
 * Each test is tagged with every suite it's in (see ../../lib/suites.js):
 * all of them 'full-regression', and the Smoke Test's cases 'smoke-test'
 * too.
 ******************************************************************************/

const { describe, it, before, after, afterEach } = require('node:test')
const assert = require('node:assert/strict')

const { loginAs, logout } = require('../../../lib/authentication')
const { createPost, deleteAllPostsForUser } = require('../../../lib/posts')
const { makeFriends, clearRelationships } = require('../../../lib/relationships')

const { startBrowser, stopBrowser, openAs, cleanUp } = require('../../lib/browser')
const { checkSuite } = require('../../lib/suites')
const { openPage, getNotifications, openNotifications, waitForNotification } = require('../../lib/app')
const postLib = require('../../lib/posts')
const commentLib = require('../../lib/comments')
const subscriptionLib = require('../../lib/postSubscriptions')
const { eventually } = require('../../lib/wait')

describe('Create PostSubscription', function() {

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

    it('As a user, I am subscribed to the posts I create and notified of comments.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const content = postLib.uniqueText('A post I made')
        const text = postLib.uniqueText('Hi')
        const author = await openAs('user1')
        const commenter = await openAs('user2')

        // User1 makes a post, and is subscribed to it.
        await openPage(author.page, '/')
        await postLib.openPostForm(author.page)
        await postLib.getPostFormTextbox(author.page).fill(content)
        await postLib.submitPost(author.page, '/')
        await postLib.waitForPostList(author.page)
        const authorsPostLocator = postLib.getPostByText(author.page, content)
        assert.equal(await authorsPostLocator.count(), 1, `Expected the post on the feed.`)
        await assertOffers(authorsPostLocator, 'Unsubscribe')

        // User2 comments on it.
        const post = { id: await authorsPostLocator.getAttribute('id') }
        await commentLib.commentOn(await subscriptionLib.openPost(commenter.page, user1, post), text)

        // User1 is notified.
        const notificationLocator = getNotifications(author.page, commentLib.authorNotificationText({
            commenter: user2.fixture.name, comment: text, post: content
        }))
        await waitForNotification(author.page, notificationLocator)
        assert.equal(await notificationLocator.count(), 1, `Expected User1 to be notified of the comment once.`)
    })

    it('As a user, I am subscribed to the posts I comment on and notified of comments.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const post = await createPost(user1.session, user1.user.id, { content: postLib.uniqueText('A post to comment on') })
        const reply = postLib.uniqueText('Yo')
        const author = await openAs('user1')
        const commenter = await openAs('user2')

        // User2 isn't subscribed until they comment.
        const postLocator = await subscriptionLib.openPost(commenter.page, user1, post)
        await assertOffers(postLocator, 'Subscribe')
        await commentLib.commentOn(postLocator, postLib.uniqueText('Hi'))
        await assertOffers(postLocator, 'Unsubscribe')

        // User1 comments on their own post.
        await commentLib.commentOn(await subscriptionLib.openPost(author.page, user1, post), reply)

        // User2 is notified.
        const notificationLocator = getNotifications(commenter.page, commentLib.subscriberNotificationText({
            commenter: user1.fixture.name, comment: reply, post: post.content
        }))
        await waitForNotification(commenter.page, notificationLocator)
        assert.equal(await notificationLocator.count(), 1, `Expected User2 to be notified of the comment once.`)
    })

    it('As a user, I am notified of comments on a post I subscribed to.', { tags: [ 'full-regression' ] }, async function() {
        const post = await createPost(user1.session, user1.user.id, { visibility: 'public', content: postLib.uniqueText('A post to subscribe to') })
        const text = postLib.uniqueText('Hi')
        const subscriber = await openAs('user3')
        const commenter = await openAs('user2')

        // User3 subscribes.
        const postLocator = await subscriptionLib.openPost(subscriber.page, user1, post)
        await postLib.subscribeToPost(postLocator)
        await assertOffers(postLocator, 'Unsubscribe')

        // User2 comments.
        await commentLib.commentOn(await subscriptionLib.openPost(commenter.page, user1, post), text)

        // User3 is notified.
        const notificationLocator = getNotifications(subscriber.page, commentLib.subscriberNotificationText({
            commenter: user2.fixture.name, comment: text, post: post.content
        }))
        await waitForNotification(subscriber.page, notificationLocator)
        assert.equal(await notificationLocator.count(), 1, `Expected User3 to be notified of the comment once.`)
    })

    it('As a user, I stop being notified when I lose the ability to view a subscribed post.', { tags: [ 'full-regression' ] }, async function() {
        const post = await createPost(user1.session, user1.user.id, { visibility: 'public', content: postLib.uniqueText('A post going private') })
        const text = postLib.uniqueText('Hi')
        const author = await openAs('user1')
        const subscriber = await openAs('user3')
        const commenter = await openAs('user2')

        // User3 subscribes while the post is public.
        const postLocator = await subscriptionLib.openPost(subscriber.page, user1, post)
        await postLib.subscribeToPost(postLocator)
        await assertOffers(postLocator, 'Unsubscribe')

        // User1 makes it private.
        const authorsPostLocator = await subscriptionLib.openPost(author.page, user1, post)
        await postLib.editPost(author.page, authorsPostLocator)
        await postLib.chooseVisibility(author.page, 'Friends')
        await postLib.saveEdit(author.page)
        await postLib.waitForPermalinkPage(author.page)
        assert.equal(await postLib.getPostVisibility(authorsPostLocator).innerText(), 'Friends')

        // User2 comments, and User1 is notified.
        await commentLib.commentOn(await subscriptionLib.openPost(commenter.page, user1, post), text)
        await waitForNotification(author.page, getNotifications(author.page, commentLib.authorNotificationText({
            commenter: user2.fixture.name, comment: text, post: post.content
        })))

        // User3 isn't. The worker sends all of a comment's notifications
        // together, so with User1's here, User3's would be too.
        await openNotifications(subscriber.page)
        assert.equal(await subscriptionLib.getNotificationsOfComment(subscriber.page, text).count(), 0,
            `Expected User3 not to be notified of a comment on a post they can no longer see.`)
    })
})
