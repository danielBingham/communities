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
 * Update Notification:
 * documentation/testing/test-cases/Notification/update/
 *
 * Every case the UI can reach: marking notifications read by opening them, and
 * all at once. The cases of what the API refuses to mark read aren't here: the
 * UI only offers a user their own notifications.
 *
 * The case's User1 is the Notification Menu user, a fixture nothing else
 * notifies, so the tests can check what the bell counts. User2 comments on
 * their public posts without being their friend: becoming friends would send
 * them notifications of its own.
 *
 * Each test is tagged with every suite it's in (see ../../lib/suites.js):
 * all of them 'full-regression', and the Smoke Test's cases 'smoke-test'
 * too.
 ******************************************************************************/

const { describe, it, before, after, afterEach } = require('node:test')
const assert = require('node:assert/strict')

const { loginAs, logout } = require('../../../lib/authentication')
const { createPost, deleteAllPostsForUser } = require('../../../lib/posts')

const { startBrowser, stopBrowser, openAs, cleanUp } = require('../../lib/browser')
const { checkSuite } = require('../../lib/suites')
const {
    openPage, openNotifications, openNotificationMenu, markNotificationsRead, waitForNotification,
    getNotificationsButton, getUnreadIndicator, getMarkAllReadLink, getNotifications, getUnreadNotifications,
    getAllNotifications
} = require('../../lib/app')
const postLib = require('../../lib/posts')
const commentLib = require('../../lib/comments')
const { eventually } = require('../../lib/wait')

describe('Update Notification', function() {

    // API sessions, for setting up and cleaning up. The tests themselves act
    // in the browser.
    let menuUser = null
    let user2 = null

    before(async function() {
        await startBrowser()

        menuUser = await loginAs('user-notification-menu')
        user2 = await loginAs('user2')
    })

    afterEach(async function(t) {
        await cleanUp(t)
        checkSuite(t)
    })

    after(async function() {
        await stopBrowser()

        // Deleting the posts deletes their comments.
        if ( menuUser ) {
            await deleteAllPostsForUser(menuUser.session, menuUser.user.id)
        }
        for (const user of [ menuUser, user2 ]) {
            if ( user ) await logout(user.session)
        }
    })

    /**
     * Make a public post of User1's, through the API, for User2 to comment on.
     * Its text is short enough for a notification to quote all of it.
     *
     * @returns {Promise<Post>}
     */
    const createUser1sPost = async function() {
        return await createPost(menuUser.session, menuUser.user.id, {
            visibility: 'public',
            content: postLib.uniqueText('Post')
        })
    }

    /**
     * As User2, comment on `post`, one of User1's, and wait for User1 to be
     * notified. Leaves User1's notification menu open.
     *
     * @param {Page} commenterPage A window of User2's.
     * @param {Page} readerPage A window of User1's.
     * @param {Post} post
     * @param {string} label What the comment says, made unique with
     * postLib.uniqueText(). Five characters or less, so that a notification's
     * quote of the comment is unique too.
     *
     * @returns {Promise<string>} The comment's text.
     */
    const notifyUser1 = async function(commenterPage, readerPage, post, label) {
        const text = postLib.uniqueText(label)
        await openPage(commenterPage, `/${menuUser.user.username}/${post.id}`)
        await postLib.waitForPermalinkPage(commenterPage)
        await commentLib.commentOn(postLib.getPostById(commenterPage, post.id), text)

        await waitForNotification(readerPage, getNotifications(readerPage, text))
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

    it(`As a user, opening a notification takes me to what it's about and marks it read.`, { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const post = await createUser1sPost()
        const reader = await openAs('user-notification-menu')
        const commenter = await openAs('user2')
        await markNotificationsRead(reader.page)

        // Two notifications, so that opening one leaves the other unread.
        const opened = await notifyUser1(commenter.page, reader.page, post, 'One')
        const unopened = await notifyUser1(commenter.page, reader.page, post, 'Two')
        await assertUnreadCount(reader.page, 2)

        // Opening one goes to the post, and the comment.
        await getNotifications(reader.page, opened).click()
        await reader.page.waitForURL((url) => url.pathname === `/${menuUser.user.username}/${post.id}`)
        await postLib.waitForPermalinkPage(reader.page)
        const postLocator = postLib.getPostById(reader.page, post.id)
        assert.equal(await postLib.getPostContent(postLocator).innerText(), post.content)
        const commentLocator = commentLib.getCommentByText(postLocator, opened)
        await commentLocator.waitFor()
        assert.equal(new URL(reader.page.url()).hash, `#${await commentLocator.getAttribute('id')}`)

        // It isn't counted as unread any more, and shows as read. The other
        // is still unread.
        await eventually(async () => await assertUnreadCount(reader.page, 1))
        await openNotificationMenu(reader.page)
        assert.equal(await getNotifications(reader.page, opened).count(), 1, `Expected the notification still in the menu.`)
        assert.equal(await getUnreadNotifications(reader.page, opened).count(), 0, `Expected the notification to show as read.`)
        assert.equal(await getUnreadNotifications(reader.page, unopened).count(), 1, `Expected the other notification to show as unread.`)
    })

    it('As a user, I can mark all my notifications read.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const post = await createUser1sPost()
        const reader = await openAs('user-notification-menu')
        const commenter = await openAs('user2')
        await markNotificationsRead(reader.page)

        // Three unread notifications.
        await notifyUser1(commenter.page, reader.page, post, 'One')
        await notifyUser1(commenter.page, reader.page, post, 'Two')
        await notifyUser1(commenter.page, reader.page, post, 'Three')
        await assertUnreadCount(reader.page, 3)
        assert.equal(await getUnreadNotifications(reader.page, post.content).count(), 3)

        // Marked read, they're still in the menu, but nothing's unread.
        const listed = await getAllNotifications(reader.page).allInnerTexts()
        await getMarkAllReadLink(reader.page).click()
        await eventually(async () => await assertUnreadCount(reader.page, 0))
        assert.deepEqual(await getAllNotifications(reader.page).allInnerTexts(), listed)
        assert.equal(await getUnreadNotifications(reader.page, /./).count(), 0, `Expected every notification to show as read.`)
    })

    it(`As a user, a notification I've read stays read everywhere.`, { tags: [ 'full-regression' ] }, async function() {
        const post = await createUser1sPost()
        const firstDevice = await openAs('user-notification-menu', { fresh: true })
        const secondDevice = await openAs('user-notification-menu', { fresh: true })
        const commenter = await openAs('user2')
        await markNotificationsRead(firstDevice.page)

        // It's unread on both devices.
        const comment = await notifyUser1(commenter.page, firstDevice.page, post, 'Hi')
        await openNotifications(secondDevice.page)
        assert.equal(await getUnreadNotifications(secondDevice.page, comment).count(), 1, `Expected the notification to be unread on the second device.`)
        await assertUnreadCount(secondDevice.page, 1)

        // User1 opens it on the first.
        await getNotifications(firstDevice.page, comment).click()
        await postLib.waitForPermalinkPage(firstDevice.page)
        await eventually(async () => await assertUnreadCount(firstDevice.page, 0))

        // It's read on the second, once the page loads again.
        await openNotifications(secondDevice.page)
        assert.equal(await getNotifications(secondDevice.page, comment).count(), 1, `Expected the notification on the second device.`)
        assert.equal(await getUnreadNotifications(secondDevice.page, comment).count(), 0, `Expected the notification to show as read on the second device.`)
        await assertUnreadCount(secondDevice.page, 0)
    })
})
