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
 * Query Notification:
 * documentation/testing/test-cases/Notification/query/
 *
 * Every case the UI can reach: the notification menu, notifications arriving
 * live, and desktop notifications. The cases of who the API refuses the
 * notification list to aren't here: the app doesn't offer them the menu.
 *
 * The operating system shows desktop notifications, out of the tests' reach,
 * so that case is partially covered: the test checks the notification the app
 * makes, and what the app does when it's told it was clicked.
 *
 * In most tests, the case's User1 is the Notification Menu user, a fixture
 * nothing else notifies, so the tests can check what the bell counts. User2
 * comments on their public posts without being their friend: becoming friends
 * would send them notifications of its own.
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
const { setUserSettings, restoreUserSettings } = require('../../../lib/users')

const { startBrowser, stopBrowser, openAs, cleanUp } = require('../../lib/browser')
const { checkSuite } = require('../../lib/suites')
const {
    NOTIFICATION_TIMEOUT, openPage, openNotifications, openNotificationMenu, openLiveNotifications,
    markNotificationsRead, waitForNotification, waitForNotificationSubscription, getNotificationsButton,
    getUnreadIndicator, getNotifications, getUnreadNotifications, getAllNotifications,
    getDesktopNotificationsQuestion
} = require('../../lib/app')
const postLib = require('../../lib/posts')
const commentLib = require('../../lib/comments')
const relationshipLib = require('../../lib/relationships')
const userLib = require('../../lib/users')
const { eventually } = require('../../lib/wait')

describe('Query Notification', function() {

    // API sessions, for setting up and cleaning up. The tests themselves act
    // in the browser.
    let menuUser = null
    let listUser = null
    let user1 = null
    let user2 = null

    before(async function() {
        await startBrowser()

        menuUser = await loginAs('user-notification-menu')
        listUser = await loginAs('user-notification-list')
        user1 = await loginAs('user1')
        user2 = await loginAs('user2')

        await clearRelationships([ user1, user2 ])
    })

    afterEach(async function(t) {
        await cleanUp(t)
        checkSuite(t)
    })

    after(async function() {
        await stopBrowser()

        if ( user1 && user2 ) {
            await clearRelationships([ user1, user2 ])
        }

        // Deleting the posts deletes their comments.
        for (const user of [ menuUser, listUser, user1, user2 ]) {
            if ( user ) {
                await deleteAllPostsForUser(user.session, user.user.id)
                await logout(user.session)
            }
        }
    })

    /**
     * Make a post of `author`'s, through the API, for the test to comment on.
     * Its text is short enough for a notification to quote all of it.
     *
     * @param {Object} author Who to post as, as loginAs() returns them.
     * @param {string} visibility 'public' or 'private'.
     *
     * @returns {Promise<Post>}
     */
    const createPostToCommentOn = async function(author, visibility) {
        return await createPost(author.session, author.user.id, {
            visibility: visibility,
            content: postLib.uniqueText('Post')
        })
    }

    /**
     * Open `post`, by `author`, on its own page, and comment on it.
     *
     * @param {Page} page A window of the commenter's.
     * @param {Object} author The post's author, as loginAs() returns them.
     * @param {Post} post
     * @param {string} label What the comment says, made unique with
     * postLib.uniqueText(). Five characters or less, so that a notification's
     * quote of the comment is unique too.
     *
     * @returns {Promise<string>} The comment's text.
     */
    const commentOnPost = async function(page, author, post, label) {
        const text = postLib.uniqueText(label)
        await openPage(page, `/${author.user.username}/${post.id}`)
        await postLib.waitForPermalinkPage(page)
        await commentLib.commentOn(postLib.getPostById(page, post.id), text)
        return text
    }

    /**
     * Assert that the notification menu's button says `count` notifications
     * are unread, both on the bell and in its name, which screen readers
     * read.
     *
     * @param {Page} page
     * @param {number} count
     *
     * @returns {Promise<void>}
     */
    const assertUnreadCount = async function(page, count) {
        const name = await getNotificationsButton(page).getAttribute('aria-label')
        const shown = await getUnreadIndicator(page).allInnerTexts()
        if ( count === 0 ) {
            assert.equal(name, 'Notifications')
            assert.deepEqual(shown, [], `Expected no unread count on the bell.`)
        } else {
            assert.equal(name, `Notifications, ${count} unread`)
            assert.deepEqual(shown, [ String(count) ], `Expected ${count} unread on the bell.`)
        }
    }

    /**
     * Get how heavy the text of the notification `notificationLocator` finds
     * is, which is what tells an unread one from a read one by eye. A value,
     * read from the page.
     *
     * @param {Locator} notificationLocator
     *
     * @returns {Promise<string>} A CSS font weight: '400' is normal, and '700'
     * is bold.
     */
    const getFontWeight = async function(notificationLocator) {
        return await notificationLocator.evaluate((notification) => window.getComputedStyle(notification).fontWeight)
    }

    it('As a user, a new notification arrives without refreshing the page.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const post = await createPostToCommentOn(menuUser, 'public')
        const reader = await openAs('user-notification-menu')
        const commenter = await openAs('user2')
        await markNotificationsRead(reader.page)

        // User1 has their feed open, with nothing unread.
        const subscribed = waitForNotificationSubscription(reader.page)
        await openPage(reader.page, '/')
        await subscribed
        await assertUnreadCount(reader.page, 0)

        // User2 comments, and the bell on the page User1 has open counts it.
        const comment = await commentOnPost(commenter.page, menuUser, post, 'Hi')
        await eventually(async () => await assertUnreadCount(reader.page, 1), { timeout: NOTIFICATION_TIMEOUT })

        // It's the newest in the menu.
        await openNotificationMenu(reader.page)
        assert.equal(await getAllNotifications(reader.page).first().innerText(), commentLib.authorNotificationText({
            commenter: user2.fixture.name,
            comment: comment,
            post: post.content
        }))
    })

    it('As a user, the notification menu lists my notifications, newest first.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const post = await createPostToCommentOn(menuUser, 'public')
        const reader = await openAs('user-notification-menu')
        const commenter = await openAs('user2')

        // User2 comments three times, and User1 reads the first notification
        // before the others are sent. The worker sends each one on its own
        // time, so this waits for one before making the next.
        const first = await commentOnPost(commenter.page, menuUser, post, 'One')
        await waitForNotification(reader.page, getNotifications(reader.page, first))
        await markNotificationsRead(reader.page)
        const second = await commentOnPost(commenter.page, menuUser, post, 'Two')
        await waitForNotification(reader.page, getNotifications(reader.page, second))
        const third = await commentOnPost(commenter.page, menuUser, post, 'Three')
        await waitForNotification(reader.page, getNotifications(reader.page, third))

        // They're the newest three in the menu, the most recent first.
        const expected = [ third, second, first ].map((comment) => commentLib.authorNotificationText({
            commenter: user2.fixture.name,
            comment: comment,
            post: post.content
        }))
        const listed = await getAllNotifications(reader.page).allInnerTexts()
        assert.deepEqual(listed.slice(0, 3), expected)

        // The two that are unread look different from the one that's read.
        assert.deepEqual(await getUnreadNotifications(reader.page, post.content).allInnerTexts(), expected.slice(0, 2))
        const readWeight = await getFontWeight(getNotifications(reader.page, first))
        assert.equal(readWeight, '400', `Expected the read notification not to be bold.`)
        assert.equal(await getFontWeight(getNotifications(reader.page, second)), '700', `Expected the unread notifications to be bold.`)
        assert.equal(await getFontWeight(getNotifications(reader.page, third)), '700', `Expected the unread notifications to be bold.`)
    })

    it('As a user with no notifications, the menu says so.', { tags: [ 'full-regression' ] }, async function() {
        const { page } = await openAs('user-notification-none')

        await openNotifications(page)
        assert.equal(await page.getByRole('banner').getByText('No notifications.', { exact: true }).isVisible(), true, `Expected the menu to say there are no notifications.`)
        assert.equal(await getAllNotifications(page).count(), 0)
        await assertUnreadCount(page, 0)
    })

    it('As a user, a notification about something I can no longer see opens to a not found page.', { tags: [ 'full-regression' ] }, async function() {
        await makeFriends(user1.session, user1.user.id, user2.session, user2.user.id)
        const post = await createPostToCommentOn(user1, 'private')
        const author = await openAs('user1')
        const friend = await openAs('user2')

        // User2 comments on their friend's private post, which subscribes
        // them to it, so they're told of User1's comment.
        await commentOnPost(friend.page, user1, post, 'Hi')
        const reply = await commentOnPost(author.page, user1, post, 'Hey')
        const notificationLocator = getNotifications(friend.page, commentLib.subscriberNotificationText({
            commenter: user1.fixture.name,
            comment: reply,
            post: post.content
        }))
        await waitForNotification(friend.page, notificationLocator)
        assert.equal(await notificationLocator.count(), 1, `Expected one notification of User1's comment.`)

        // User1 removes them, and the post is only for friends.
        const profileLocator = await relationshipLib.openProfileButtons(author.page, user2.user)
        await relationshipLib.takeFriendAction(profileLocator, 'Remove')

        // The notification still opens the post's page, which isn't found.
        await notificationLocator.click()
        await friend.page.waitForURL((url) => url.pathname === `/${user1.user.username}/${post.id}`)
        await postLib.waitForPermalinkPage(friend.page)
        assert.equal(await postLib.getPostNotFoundError(friend.page).count(), 1, `Expected the post not to be found.`)
        assert.equal(await postLib.getPostById(friend.page, post.id).count(), 0, `Expected the post not to show.`)
    })

    it('As a user, the notification list holds only my own notifications, read and unread.', { tags: [ 'full-regression' ] }, async function() {
        const listUsersPost = await createPostToCommentOn(listUser, 'public')
        const user2sPost = await createPostToCommentOn(user2, 'public')
        const reader = await openAs('user-notification-list')
        const other = await openAs('user2')

        // User1 is told of two comments by User2, and has read the first.
        const first = await commentOnPost(other.page, listUser, listUsersPost, 'One')
        await waitForNotification(reader.page, getNotifications(reader.page, first))
        await markNotificationsRead(reader.page)
        const second = await commentOnPost(other.page, listUser, listUsersPost, 'Two')
        await waitForNotification(reader.page, getNotifications(reader.page, second))

        // User2 is told of one by User1.
        const reply = await commentOnPost(reader.page, user2, user2sPost, 'Hi')
        await waitForNotification(other.page, getNotifications(other.page, reply))

        // User1's menu has their own two, read and unread, newest first, and
        // nothing else.
        await openNotifications(reader.page)
        const expected = [ second, first ].map((comment) => commentLib.authorNotificationText({
            commenter: user2.fixture.name,
            comment: comment,
            post: listUsersPost.content
        }))
        assert.deepEqual(await getAllNotifications(reader.page).allInnerTexts(), expected)
        assert.deepEqual(await getUnreadNotifications(reader.page, listUsersPost.content).allInnerTexts(), [ expected[0] ])

        // And User2's has none of User1's.
        assert.equal(await getNotifications(other.page, listUsersPost.content).count(), 0, `Expected none of User1's notifications in User2's menu.`)
    })

    describe('Desktop notifications', function() {

        it(`As a user on the web, I'm asked once whether to show desktop notifications.`, { tags: [ 'full-regression' ] }, async function() {
            // The recording says whether the browser's been asked, which
            // headless Chromium gets wrong.
            const { context, page } = await openAs('user-notification-menu', { fresh: true, allowNotifications: false })
            await userLib.recordDesktopNotifications(context)
            const questionLocator = getDesktopNotificationsQuestion(page)

            // It asks.
            await openPage(page, '/')
            await questionLocator.waitFor()
            assert.deepEqual(await questionLocator.getByRole('button').allInnerTexts(), [ 'No', 'Yes' ])

            // Answered, it goes.
            const answered = page.waitForResponse((response) => response.request().method() === 'PATCH'
                && new URL(response.url()).pathname.endsWith('/device'))
            await questionLocator.getByRole('button', { name: 'No', exact: true }).click()
            assert.equal((await answered).ok(), true, `Expected the answer to be saved.`)
            await questionLocator.waitFor({ state: 'detached' })

            // And it doesn't come back when the page loads again.
            await openNotifications(page)
            assert.equal(await questionLocator.count(), 0, `Expected not to be asked again.`)
        })

        it(`As a user on the web, a new notification shows as a desktop notification when I've allowed them.`, { tags: [ 'full-regression' ] }, async function() {
            const post = await createPostToCommentOn(menuUser, 'public')

            // The fixtures have desktop notifications off. A session keeps the
            // settings it logged in with, so User1 logs in after turning them
            // on.
            await setUserSettings(menuUser.session, menuUser.user.id, {
                ...menuUser.user.settings,
                notifications: userLib.notificationSettings({ web: true, email: false, desktop: true, mobile: false })
            })
            try {
                const reader = await openAs('user-notification-menu', { fresh: true })
                const commenter = await openAs('user2')

                // User1 leaves their feed open in a background tab.
                await userLib.recordDesktopNotifications(reader.context)
                await openLiveNotifications(reader.page)
                const foregroundPage = await reader.context.newPage()
                await foregroundPage.bringToFront()

                // User2 comments, and the app shows a desktop notification.
                const comment = await commentOnPost(commenter.page, menuUser, post, 'Hi')
                const expected = commentLib.authorNotificationText({
                    commenter: user2.fixture.name,
                    comment: comment,
                    post: post.content
                })
                await eventually(async () => assert.deepEqual(await userLib.getDesktopNotifications(reader.page), [ expected ]), { timeout: NOTIFICATION_TIMEOUT })

                // Clicked, it opens the post in the tab it came from.
                await userLib.clickDesktopNotification(reader.page, expected)
                await reader.page.waitForURL((url) => url.pathname === `/${menuUser.user.username}/${post.id}`)
                await postLib.waitForPermalinkPage(reader.page)
                const postLocator = postLib.getPostById(reader.page, post.id)
                assert.equal(await postLib.getPostContent(postLocator).innerText(), post.content)
            } finally {
                await restoreUserSettings(menuUser.session, menuUser.user.id, menuUser.user.settings)
            }
        })
    })
})
