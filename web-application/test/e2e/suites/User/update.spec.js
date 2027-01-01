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
 * Update User: documentation/testing/test-cases/User/update/
 *
 * Every case the integration tests don't cover that the UI can reach without
 * an inbox or a phone: the confirmation and reset links are only ever
 * emailed, and push notifications only reach the apps. Where a case checks
 * for an email or a push notification, the test checks the rest of it, and
 * the case is marked partially covered.
 *
 * Most tests change their account (its profile, settings, password, email,
 * Multifactor Authentication or status), so each creates a user of its own,
 * which is deleted when the test ends. The suite's users are the ones they
 * deal with, whose accounts no test changes.
 *
 * Each test is tagged with every suite it's in (see ../../lib/suites.js):
 * all of them 'full-regression', and the Smoke Test's cases 'smoke-test'
 * too.
 ******************************************************************************/

const { describe, it, before, after, afterEach } = require('node:test')
const assert = require('node:assert/strict')

const { loginAs } = require('../../../lib/authentication')
const { createSuiteUsers, deleteSuiteUsers, createTestUsers } = require('../../../lib/testUsers')
const { createPost, deletePost } = require('../../../lib/posts')
const { addComment } = require('../../../lib/postComments')
const { makeFriends, sendFriendRequest } = require('../../../lib/relationships')
const { patchUser, setUserSetting, setUserSettings } = require('../../../lib/users')
const { uploadMedia } = require('../../../lib/files')
const { getMedia } = require('../../../lib/fixtures/media')
const { getFixture } = require('../../../lib/fixtures')
const { currentToken, wrongToken } = require('../../../lib/multifactor')

const config = require('../../lib/config')
const { startBrowser, stopBrowser, openAs, openLoggedOut, cleanUp } = require('../../lib/browser')
const { checkSuite } = require('../../lib/suites')
const {
    openPage, getAccountMenuButton, getNotifications, getNotificationsButton, openLiveNotifications,
    waitForNotificationSubscription, waitForNotification, logOut, logIn, submitLogIn, getLogInError, getLogInButton, getErrorDialog
} = require('../../lib/app')
const userLib = require('../../lib/users')
const postLib = require('../../lib/posts')
const mediaLib = require('../../lib/media')
const { eventually } = require('../../lib/wait')

// The width a profile shows its image at: processing scales images to it.
const PROFILE_IMAGE_WIDTH = 200

// How long to wait for a notification to arrive: the worker sends them, on
// its own time.
const NOTIFICATION_TIMEOUT = Math.max(config.TIMEOUT, 30000)

describe('Update User', function() {

    before(async function() {
        await startBrowser()

        await createSuiteUsers({
            // For the Preferences, Reset Password and Site Admin tests.
            'user1': { name: 'Test User1' },
            'user-site-admin': { name: 'Test User Site Admin', siteRole: 'admin' },
            'user-site-moderator': { name: 'Test User Site Moderator', siteRole: 'moderator' },

            // For the Notifications tests, to notify their user.
            'sender': { name: 'Test User Sender' },
            'requester': { name: 'Test User Requester' },
            'mentioned': { name: 'Test User Mentioned' },

            // For the Privacy tests, to look at their user's profile.
            'user2': { name: 'Test User2' },
            'user3': { name: 'Test User3' },
            'user4': { name: 'Test User4' },
            'user5': { name: 'Test User5' }
        })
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
     * Open a window for the fixture `key` with a session of its own, on its
     * feed. A session keeps the account as it was when it logged in, so a
     * test that sets the account up through the API opens it after that.
     *
     * @param {string} key
     *
     * @returns {Promise<Object>} `{ fixture, context, page }`
     */
    const openFresh = async function(key) {
        const window = await openAs(key, { fresh: true })
        await openPage(window.page, '/')
        return window
    }

    // ========================================================================
    // Profile
    // ========================================================================

    describe('Profile', function() {

        /**
         * Create the test's user, with a new account's profile: a name, no
         * "About You" and no image.
         *
         * @param {TestContext} t The test's context.
         *
         * @returns {Promise<Object>} The user, as loginAs() returns them.
         */
        const createProfileUser = async function(t) {
            await createTestUsers(t, { 'user-profile': { name: 'Test User Profile' } })
            return await loginAs('user-profile')
        }

        /**
         * Open the Edit Profile form of the test's user, from the account
         * menu, in a fresh window.
         *
         * @returns {Promise<Object>} `{ fixture, context, page }`
         */
        const openEditProfile = async function() {
            const window = await openFresh('user-profile')
            await userLib.openAccountPage(window.page, 'Edit Profile')
            return window
        }

        /**
         * Assert that `user`'s profile, on `page`, shows the image with
         * `fileId`, cropped square, at the width a profile shows it. The crop
         * scales each side on its own, and rounds, so one side can come out a
         * pixel longer.
         *
         * @param {Page} page
         * @param {User} user
         * @param {string} fileId
         *
         * @returns {Promise<void>}
         */
        const assertProfileImage = async function(page, user, fileId) {
            const imageLocator = userLib.getProfileImage(userLib.getProfile(page, user))
            await mediaLib.waitForMedia(imageLocator)
            assert.equal(await mediaLib.getFileId(imageLocator), fileId)
            const size = await mediaLib.getMediaSize(imageLocator)
            assert.equal(size.width, PROFILE_IMAGE_WIDTH, `Expected the image at the profile's width: it's ${JSON.stringify(size)}.`)
            assert.ok(Math.abs(size.height - size.width) <= 1, `Expected the image to be square: it's ${JSON.stringify(size)}.`)
        }

        it('As a user, I can upload a profile image.', { tags: [ 'smoke-test', 'full-regression' ] }, async function(t) {
            const profileUser = await createProfileUser(t)
            const { page } = await openEditProfile()

            // Uploaded and processed, the image is offered to crop.
            await mediaLib.attachCroppedImage(page, getMedia('image-2'))
            const fileId = await mediaLib.getFileId(mediaLib.getDraftImage(page))

            await userLib.submitProfileForm(page, profileUser.user)
            await assertProfileImage(page, profileUser.user, fileId)
        })

        it(`As a user, I can edit my "Name".`, { tags: [ 'smoke-test', 'full-regression' ] }, async function(t) {
            const profileUser = await createProfileUser(t)
            const name = 'Test User Renamed'
            const { page } = await openEditProfile()

            assert.equal(await userLib.getNameField(page).inputValue(), profileUser.fixture.name)
            await userLib.getNameField(page).fill(name)
            await userLib.submitProfileForm(page, profileUser.user)

            const profileLocator = userLib.getProfile(page, profileUser.user)
            await profileLocator.waitFor()
            assert.equal((await userLib.getProfileName(profileLocator).innerText()).trim(), name)
            assert.match(await getAccountMenuButton(page).innerText(), new RegExp(name))
        })

        it('As a user, I can crop an uploaded profile image.', { tags: [ 'full-regression' ] }, async function(t) {
            const profileUser = await createProfileUser(t)
            const { page } = await openEditProfile()

            // An image that isn't square gets the crop tool.
            await mediaLib.attachCroppedImage(page, getMedia('png'))
            const draftLocator = mediaLib.getDraftImage(page)
            await mediaLib.waitForMedia(draftLocator)
            const draft = await mediaLib.getMediaSize(draftLocator)
            assert.notEqual(draft.width, draft.height, `The image has to be one that isn't square.`)

            // Drag the crop box away from the corner it starts in.
            await mediaLib.moveCropBox(page, 80, 40)
            const position = await mediaLib.getCropBoxPosition(page)
            assert.ok(position.x > 0 && position.y > 0, `Expected the crop box to have moved: ${JSON.stringify(position)}.`)
            const fileId = await mediaLib.getFileId(draftLocator)

            const cropped = page.waitForRequest((request) => request.method() === 'PATCH'
                && new URL(request.url()).pathname.endsWith(`/file/${fileId}`))
            await userLib.submitProfileForm(page, profileUser.user)

            // The image was cropped where the box was, and the profile shows
            // it cropped.
            const { crop } = (await cropped).postDataJSON()
            for (const side of [ 'x', 'y', 'width', 'height' ]) {
                assert.ok(Math.abs(crop[side] - position[side]) <= 1,
                    `Expected the image cropped to the box: it was cropped to ${JSON.stringify(crop)}, and the box was at ${JSON.stringify(position)}.`)
            }
            await assertProfileImage(page, profileUser.user, fileId)
        })

        it('As a user, I can edit my profile and keep its image.', { tags: [ 'full-regression' ] }, async function(t) {
            const profileUser = await createProfileUser(t)
            const about = 'Someone with an image already.'
            const image = await uploadMedia(profileUser.session, profileUser.user.id, 'image-3')
            const response = await patchUser(profileUser.session, profileUser.user.id, { id: profileUser.user.id, fileId: image.id })
            assert.equal(response.status, 200, `Couldn't set the profile image: ${JSON.stringify(response.content)}`)
            const { page } = await openEditProfile()

            // The form crops the image again, and has to wait for it to be
            // processed before it saves the profile.
            await mediaLib.waitForMedia(mediaLib.getDraftImage(page))
            await userLib.getAboutField(page).fill(about)
            await userLib.submitProfileForm(page, profileUser.user)

            const profileLocator = userLib.getProfile(page, profileUser.user)
            await profileLocator.waitFor()
            assert.equal((await userLib.getProfileAbout(profileLocator).innerText()).trim(), about)
            await assertProfileImage(page, profileUser.user, image.id)
        })

        it('As a user, I can remove an uploaded profile image.', { tags: [ 'full-regression' ] }, async function(t) {
            const profileUser = await createProfileUser(t)
            const image = await uploadMedia(profileUser.session, profileUser.user.id, 'image-3')
            const response = await patchUser(profileUser.session, profileUser.user.id, { id: profileUser.user.id, fileId: image.id })
            assert.equal(response.status, 200, `Couldn't set the profile image: ${JSON.stringify(response.content)}`)
            const { page } = await openEditProfile()

            // The form shows the profile's image, until it's removed.
            await mediaLib.waitForMedia(mediaLib.getDraftImage(page))
            assert.equal(await mediaLib.getFileId(mediaLib.getDraftImage(page)), image.id)
            await mediaLib.getRemoveImageButton(page).click()
            await mediaLib.getUploadImageButton(page).waitFor()
            assert.equal(await mediaLib.getDraftImage(page).count(), 0, `Expected the image to be gone from the form.`)

            // Submitted, the profile has no image.
            await userLib.submitProfileForm(page, profileUser.user)
            const profileLocator = userLib.getProfile(page, profileUser.user)
            await profileLocator.waitFor()
            assert.equal(await userLib.getProfileImage(profileLocator).count(), 0, `Expected the profile to have no image.`)
        })

        it(`As a user, I can edit "About You".`, { tags: [ 'full-regression' ] }, async function(t) {
            const profileUser = await createProfileUser(t)
            const about = 'Someone who likes testing their profile.'
            const { page } = await openEditProfile()

            await userLib.getAboutField(page).fill(about)
            await userLib.submitProfileForm(page, profileUser.user)

            const profileLocator = userLib.getProfile(page, profileUser.user)
            await profileLocator.waitFor()
            assert.equal((await userLib.getProfileAbout(profileLocator).innerText()).trim(), about)
        })

        it(`As a user, the update form doesn't commit updates until submitted.`, { tags: [ 'full-regression' ] }, async function(t) {
            const profileUser = await createProfileUser(t)
            const name = 'Test User Uncommitted'
            const about = 'Not saved until the form is submitted.'
            const { page, context } = await openEditProfile()

            await mediaLib.attachCroppedImage(page, getMedia('image-1'))
            const fileId = await mediaLib.getFileId(mediaLib.getDraftImage(page))
            await userLib.getNameField(page).fill(name)
            await userLib.getAboutField(page).fill(about)

            // In another tab, the profile is as it was.
            const other = await context.newPage()
            await userLib.openProfile(other, profileUser.user)
            const otherProfileLocator = userLib.getProfile(other, profileUser.user)
            assert.equal((await userLib.getProfileName(otherProfileLocator).innerText()).trim(), profileUser.fixture.name)
            assert.equal((await userLib.getProfileAbout(otherProfileLocator).innerText()).trim(), '')
            assert.equal(await userLib.getProfileImage(otherProfileLocator).count(), 0)

            // Once the form's submitted, it isn't.
            await userLib.submitProfileForm(page, profileUser.user)
            await other.reload()
            await otherProfileLocator.waitFor()
            assert.equal((await userLib.getProfileName(otherProfileLocator).innerText()).trim(), name)
            assert.equal((await userLib.getProfileAbout(otherProfileLocator).innerText()).trim(), about)
            const imageLocator = userLib.getProfileImage(otherProfileLocator)
            await mediaLib.waitForMedia(imageLocator)
            assert.equal(await mediaLib.getFileId(imageLocator), fileId)
        })
    })

    // ========================================================================
    // Preferences
    // ========================================================================

    describe('Preferences', function() {

        let admin = null

        // An Info post and an Announcement, made by the site admin.
        let infoPost = null
        let announcementPost = null

        before(async function() {
            admin = await loginAs('user-site-admin')

            infoPost = await createPost(admin.session, admin.user.id, { type: 'info', visibility: 'public', content: postLib.uniqueText('An Info post') })
            announcementPost = await createPost(admin.session, admin.user.id, { type: 'announcement', visibility: 'public', content: postLib.uniqueText('An Announcement') })
        })

        // Everyone who shows them has these posts on their feed, so they're
        // deleted as soon as these tests are done, not with the site admin.
        after(async function() {
            if ( infoPost ) await deletePost(admin.session, infoPost.id)
            if ( announcementPost ) await deletePost(admin.session, announcementPost.id)
        })

        /**
         * Create the test's user, with `setting` set to `value`, and open a
         * window for them.
         *
         * @param {TestContext} t The test's context.
         * @param {string} setting  'showInfo' or 'showAnnouncements'.
         * @param {boolean} value
         *
         * @returns {Promise<Object>} `{ fixture, context, page }`
         */
        const startWith = async function(t, setting, value) {
            await createTestUsers(t, { 'user-preferences': { name: 'Test User Preferences' } })
            const { session, user } = await loginAs('user-preferences')
            await setUserSetting(session, user.id, user.settings, setting, value)
            return await openFresh('user-preferences')
        }

        /**
         * Open the feed, and assert whether it shows `post`.
         *
         * @param {Page} page
         * @param {Post} post
         * @param {boolean} expected
         *
         * @returns {Promise<void>}
         */
        const assertInFeed = async function(page, post, expected) {
            await openPage(page, '/')
            await postLib.waitForPostList(page)
            assert.equal(await postLib.getPostById(page, post.id).count(), expected ? 1 : 0,
                `Expected the ${post.type} post ${expected ? '' : 'not '}to be in the feed.`)
        }

        /**
         * Flip the Preferences page's switch named `name` to `state`.
         *
         * @param {Page} page
         * @param {string} name 'Info' or 'Announcements'.
         * @param {string} state 'on' or 'off'.
         *
         * @returns {Promise<void>}
         */
        const turn = async function(page, name, state) {
            const startState = state === 'on' ? 'off' : 'on'

            await userLib.openAccountPage(page, 'Preferences')
            const switchLocator = page.getByRole('switch', { name: name, exact: true })
            assert.equal(await userLib.getSwitchState(switchLocator), startState, `Expected ${name} to start ${startState}.`)
            await userLib.flipSwitch(switchLocator)
            assert.equal(await userLib.getSwitchState(switchLocator), state)
        }

        describe('Info Posts', function() {

            it('As a user, I should not receive Info posts in my feed when they are turned off.', { tags: [ 'full-regression' ] }, async function(t) {
                const { page } = await startWith(t, 'showInfo', true)
                await assertInFeed(page, infoPost, true)

                await turn(page, 'Info', 'off')
                await assertInFeed(page, infoPost, false)
            })

            it('As a user, I should receive Info posts in my feed when they are turned on.', { tags: [ 'full-regression' ] }, async function(t) {
                const { page } = await startWith(t, 'showInfo', false)
                await assertInFeed(page, infoPost, false)

                await turn(page, 'Info', 'on')
                await assertInFeed(page, infoPost, true)
            })
        })

        describe('Announcement Posts', function() {

            it('As a user, I can turn Announcement posts off.', { tags: [ 'full-regression' ] }, async function(t) {
                const { page } = await startWith(t, 'showAnnouncements', true)
                await assertInFeed(page, announcementPost, true)

                await turn(page, 'Announcements', 'off')
                await assertInFeed(page, announcementPost, false)
            })

            it('As a user, I can turn Announcement posts back on.', { tags: [ 'full-regression' ] }, async function(t) {
                const { page } = await startWith(t, 'showAnnouncements', false)
                await assertInFeed(page, announcementPost, false)

                await turn(page, 'Announcements', 'on')
                await assertInFeed(page, announcementPost, true)
            })
        })
    })

    // ========================================================================
    // Notifications
    //
    // User1 is the receiver, who each test creates, and User2 the sender, each
    // with a PUBLIC post. User2 comments on User1's post, which notifies User1
    // as its author ("Comments on Subscribed Posts"), and mentions User1 in a
    // comment on their own post ("Mentions in Comments"). They aren't friends:
    // becoming friends would send User1 a notification of its own.
    // ========================================================================

    describe('Notifications', function() {

        let sender = null
        let requester = null
        let mentioned = null
        let senderPost = null

        // The test's own user, and their post, from startWith().
        let receiver = null
        let receiverPost = null

        before(async function() {
            sender = await loginAs('sender')
            requester = await loginAs('requester')
            mentioned = await loginAs('mentioned')

            senderPost = await createPost(sender.session, sender.user.id, { visibility: 'public', content: postLib.uniqueText(`The sender's post`) })
        })

        /**
         * Create the test's receiver, with a public post, whose notifications
         * are sent on `channels`. Open a window for them, recording its
         * desktop notifications, on the Notifications page.
         *
         * @param {TestContext} t The test's context.
         * @param {Object} channels `{ web, email, desktop, mobile }`, each
         * true or false.
         *
         * @returns {Promise<Object>} `{ fixture, context, page }`
         */
        const startWith = async function(t, channels) {
            await createTestUsers(t, { 'receiver': { name: 'Test User Receiver' } })
            receiver = await loginAs('receiver')
            receiverPost = await createPost(receiver.session, receiver.user.id, { visibility: 'public', content: postLib.uniqueText(`The receiver's post`) })
            await setUserSettings(receiver.session, receiver.user.id, {
                ...receiver.user.settings,
                notifications: userLib.notificationSettings(channels)
            })

            const window = await openAs('receiver')
            await userLib.recordDesktopNotifications(window.context)
            await openPage(window.page, '/')
            await userLib.openAccountPage(window.page, 'Notifications')
            return window
        }

        /**
         * Get one of a notification setting's switches on the Notifications
         * page.
         *
         * @param {Page} page
         * @param {string} label    The setting: 'All Notifications', 'Comments
         * on Subscribed Posts', 'Mentions in Comments', ...
         * @param {string} name     'Silence', 'Desktop', 'Mobile' or 'Email'.
         *
         * @returns {Locator}
         */
        const getSwitch = function(page, label, name) {
            return userLib.getNotificationSwitch(userLib.getNotificationSetting(page, label), name)
        }

        /**
         * Assert that `name`'s switch is `expected` for every setting on the
         * Notifications page.
         *
         * @param {Page} page
         * @param {string} name     'Silence', 'Desktop', 'Mobile' or 'Email'.
         * @param {string} expected 'on' or 'off'.
         *
         * @returns {Promise<void>}
         */
        const assertAll = async function(page, name, expected) {
            const states = await userLib.getNotificationSwitchStates(page, name)
            assert.ok(Object.keys(states).length > 1, `Expected the page's settings.`)
            for (const [ label, state ] of Object.entries(states)) {
                assert.equal(state, expected, `Expected "${name}" to be ${expected} for ${label}.`)
            }
        }

        /**
         * As the sender, comment on the receiver's post, which notifies them
         * as its author. Returns how the comment starts, which the
         * notification quotes.
         *
         * @returns {Promise<string>}
         */
        const commentOnTheirPost = async function() {
            const intro = postLib.uniqueText('Hi')
            await addComment(sender.session, receiverPost.id, intro)
            return intro
        }

        /**
         * As the sender, mention the receiver in a comment on the sender's
         * own post. Returns how the comment starts, which the notification
         * quotes.
         *
         * @returns {Promise<string>}
         */
        const mentionThem = async function() {
            const intro = postLib.uniqueText('Hey')
            await addComment(sender.session, senderPost.id, `${intro} @${receiver.user.username}`)
            return intro
        }

        /**
         * Wait for the notification that quotes `intro` to reach the open
         * notification menu on `page`. It arrives over the WebSocket, without
         * the page loading again, which is when the app shows a desktop
         * notification for it.
         *
         * @param {Page} page   A window with the notification menu open
         * (openLiveNotifications()).
         * @param {string} intro
         *
         * @returns {Promise<void>}
         */
        const waitForLiveNotification = async function(page, intro) {
            await getNotifications(page, intro).first().waitFor({ timeout: NOTIFICATION_TIMEOUT })
        }

        /**
         * Assert whether the app showed a desktop notification quoting
         * `intro` on `page` since it loaded.
         *
         * @param {Page} page
         * @param {string} intro
         * @param {boolean} expected
         *
         * @returns {Promise<void>}
         */
        const assertDesktopNotification = async function(page, intro, expected) {
            const shown = (await userLib.getDesktopNotifications(page)).filter((body) => body.includes(intro))
            assert.equal(shown.length, expected ? 1 : 0,
                `Expected ${expected ? 'a' : 'no'} desktop notification quoting "${intro}": ${JSON.stringify(await userLib.getDesktopNotifications(page))}`)
        }

        it('As a user, I should not receive any notifications when All Notifications are Silenced.', { tags: [ 'smoke-test', 'full-regression' ] }, async function(t) {
            const { page } = await startWith(t, { web: true, email: true, desktop: true, mobile: true })

            await userLib.flipSwitch(getSwitch(page, 'All Notifications', 'Silence'))
            await assertAll(page, 'Silence', 'on')
            await assertAll(page, 'Desktop', 'off')
            await assertAll(page, 'Mobile', 'off')
            await assertAll(page, 'Email', 'off')

            // The notification menu open, ready for anything that arrives,
            // with nothing unread.
            await openLiveNotifications(page)
            await page.getByRole('banner').getByRole('menuitem', { name: 'Mark All Read', exact: true }).click()
            await eventually(async () => assert.equal(await getNotificationsButton(page).getAttribute('aria-label'), 'Notifications'))

            // The requester asks to be friends, and the sender mentions them
            // in a post, along with someone who has notifications on.
            await sendFriendRequest(requester.session, requester.user.id, receiver.user.id)
            const intro = postLib.uniqueText('Hello')
            await createPost(sender.session, sender.user.id, {
                visibility: 'public',
                content: `${intro} @${receiver.user.username} @${mentioned.user.username}`
            })
            const mentionedWindow = await openAs('mentioned')
            await waitForNotification(mentionedWindow.page, getNotifications(mentionedWindow.page, intro))

            // Once they have theirs, nothing has reached the receiver: no
            // notification, and no desktop notification.
            assert.equal(await getNotificationsButton(page).getAttribute('aria-label'), 'Notifications', `Expected nothing unread.`)
            assert.equal(await getNotifications(page, intro).count(), 0, `Expected no notification of the mention.`)
            assert.equal(await getNotifications(page, `${requester.fixture.name} sent you a friend request.`).count(), 0, `Expected no notification of the friend request.`)
            assert.deepEqual(await userLib.getDesktopNotifications(page), [], `Expected no desktop notifications.`)
        })

        describe('All Notifications', function() {

            describe('Email', function() {

                it('As a user, I should not receive Email notifications when All Notifications: Email is turned off.', { tags: [ 'full-regression' ] }, async function(t) {
                    const { page } = await startWith(t, { web: true, email: true, desktop: false, mobile: false })

                    await userLib.flipSwitch(getSwitch(page, 'All Notifications', 'Email'))
                    await assertAll(page, 'Email', 'off')

                    // Both still reach the notification menu.
                    await openLiveNotifications(page)
                    const comment = await commentOnTheirPost()
                    const mention = await mentionThem()
                    await waitForLiveNotification(page, comment)
                    await waitForLiveNotification(page, mention)
                })

                it('As a user, I should receive Email Notifications when All Notifications: Email is turned on.', { tags: [ 'full-regression' ] }, async function(t) {
                    const { page } = await startWith(t, { web: true, email: false, desktop: false, mobile: false })

                    await userLib.flipSwitch(getSwitch(page, 'All Notifications', 'Email'))
                    await assertAll(page, 'Email', 'on')
                })

                it('As a user, I should not receive Email notifications when a specific notification is turned off, if All Notifications: Email is turned on.', { tags: [ 'full-regression' ] }, async function(t) {
                    const { page } = await startWith(t, { web: true, email: true, desktop: false, mobile: false })

                    await userLib.flipSwitch(getSwitch(page, 'Comments on Subscribed Posts', 'Email'))
                    assert.equal(await userLib.getSwitchState(getSwitch(page, 'Comments on Subscribed Posts', 'Email')), 'off')
                    assert.equal(await userLib.getSwitchState(getSwitch(page, 'All Notifications', 'Email')), 'on', `Expected All Notifications' Email still on.`)

                    // The comment still reaches the notification menu.
                    await openLiveNotifications(page)
                    await waitForLiveNotification(page, await commentOnTheirPost())
                })

                it('As a user, turning on a specific notification should turn All Notifications: Email back on when it is off.', { tags: [ 'full-regression' ] }, async function(t) {
                    const { page } = await startWith(t, { web: true, email: true, desktop: false, mobile: false })

                    await userLib.flipSwitch(getSwitch(page, 'All Notifications', 'Email'))
                    await assertAll(page, 'Email', 'off')

                    await userLib.flipSwitch(getSwitch(page, 'Mentions in Comments', 'Email'))
                    await eventually(async () => assert.equal(await userLib.getSwitchState(getSwitch(page, 'All Notifications', 'Email')), 'on',
                        `Expected All Notifications' Email on again.`))
                    assert.equal(await userLib.getSwitchState(getSwitch(page, 'Comments on Subscribed Posts', 'Email')), 'off',
                        `Expected Comments on Subscribed Posts' Email still off.`)
                })
            })

            describe('Desktop', function() {

                it('As a user, I should not receive Desktop notifications when All Notifications: Desktop is turned off.', { tags: [ 'full-regression' ] }, async function(t) {
                    const { page } = await startWith(t, { web: true, email: false, desktop: true, mobile: false })

                    await userLib.flipSwitch(getSwitch(page, 'All Notifications', 'Desktop'))
                    await assertAll(page, 'Desktop', 'off')

                    // Both reach the notification menu, and neither makes a
                    // desktop notification.
                    await openLiveNotifications(page)
                    const comment = await commentOnTheirPost()
                    const mention = await mentionThem()
                    await waitForLiveNotification(page, comment)
                    await waitForLiveNotification(page, mention)
                    await assertDesktopNotification(page, comment, false)
                    await assertDesktopNotification(page, mention, false)
                })

                it('As a user, I should receive Desktop notifications when All Notifications: Desktop is turned on.', { tags: [ 'full-regression' ] }, async function(t) {
                    const { page } = await startWith(t, { web: true, email: false, desktop: false, mobile: false })

                    await userLib.flipSwitch(getSwitch(page, 'All Notifications', 'Desktop'))
                    await assertAll(page, 'Desktop', 'on')

                    await openLiveNotifications(page)
                    const comment = await commentOnTheirPost()
                    await waitForLiveNotification(page, comment)
                    await assertDesktopNotification(page, comment, true)
                })

                it('As a user, I should not receive a Desktop notification when All Notifications: Desktop is turned on, but a more specific Desktop notification is turned off.', { tags: [ 'full-regression' ] }, async function(t) {
                    const { page } = await startWith(t, { web: true, email: false, desktop: true, mobile: false })

                    await userLib.flipSwitch(getSwitch(page, 'Comments on Subscribed Posts', 'Desktop'))
                    assert.equal(await userLib.getSwitchState(getSwitch(page, 'All Notifications', 'Desktop')), 'on', `Expected All Notifications' Desktop still on.`)

                    await openLiveNotifications(page)
                    const comment = await commentOnTheirPost()
                    await waitForLiveNotification(page, comment)
                    await assertDesktopNotification(page, comment, false)

                    const mention = await mentionThem()
                    await waitForLiveNotification(page, mention)
                    await assertDesktopNotification(page, mention, true)
                })

                it('As a user, turning on a more specific Desktop notification should turn All Notifications: Desktop back on.', { tags: [ 'full-regression' ] }, async function(t) {
                    const { page } = await startWith(t, { web: true, email: false, desktop: true, mobile: false })

                    await userLib.flipSwitch(getSwitch(page, 'All Notifications', 'Desktop'))
                    await assertAll(page, 'Desktop', 'off')
                    await userLib.flipSwitch(getSwitch(page, 'Mentions in Comments', 'Desktop'))
                    await eventually(async () => assert.equal(await userLib.getSwitchState(getSwitch(page, 'All Notifications', 'Desktop')), 'on',
                        `Expected All Notifications' Desktop on again.`))
                    assert.equal(await userLib.getSwitchState(getSwitch(page, 'Comments on Subscribed Posts', 'Desktop')), 'off',
                        `Expected Comments on Subscribed Posts' Desktop still off.`)

                    await openLiveNotifications(page)
                    const mention = await mentionThem()
                    await waitForLiveNotification(page, mention)
                    await assertDesktopNotification(page, mention, true)

                    const comment = await commentOnTheirPost()
                    await waitForLiveNotification(page, comment)
                    await assertDesktopNotification(page, comment, false)
                })
            })

            describe('Mobile', function() {

                it('As a user, I should not receive mobile notifications when All Notifications: Mobile is turned off.', { tags: [ 'full-regression' ] }, async function(t) {
                    const { page } = await startWith(t, { web: true, email: false, desktop: false, mobile: true })

                    await userLib.flipSwitch(getSwitch(page, 'All Notifications', 'Mobile'))
                    await assertAll(page, 'Mobile', 'off')

                    // Both still reach the notification menu.
                    await openLiveNotifications(page)
                    const comment = await commentOnTheirPost()
                    const mention = await mentionThem()
                    await waitForLiveNotification(page, comment)
                    await waitForLiveNotification(page, mention)
                })

                it('As a user, I should receive mobile notifications when All Notifications: Mobile is turned on.', { tags: [ 'full-regression' ] }, async function(t) {
                    const { page } = await startWith(t, { web: true, email: false, desktop: false, mobile: false })

                    await userLib.flipSwitch(getSwitch(page, 'All Notifications', 'Mobile'))
                    await assertAll(page, 'Mobile', 'on')
                })

                it('As a user, I should not receive a Mobile notification when All Notifications: Mobile is turned on, but a more specific Mobile notification is turned off.', { tags: [ 'full-regression' ] }, async function(t) {
                    const { page } = await startWith(t, { web: true, email: false, desktop: false, mobile: true })

                    await userLib.flipSwitch(getSwitch(page, 'Comments on Subscribed Posts', 'Mobile'))
                    assert.equal(await userLib.getSwitchState(getSwitch(page, 'Comments on Subscribed Posts', 'Mobile')), 'off')
                    assert.equal(await userLib.getSwitchState(getSwitch(page, 'All Notifications', 'Mobile')), 'on', `Expected All Notifications' Mobile still on.`)

                    // The comment still reaches the notification menu.
                    await openLiveNotifications(page)
                    await waitForLiveNotification(page, await commentOnTheirPost())
                })

                it('As a user, turning on a more specific Mobile notification should turn All Notifications: Mobile on.', { tags: [ 'full-regression' ] }, async function(t) {
                    const { page } = await startWith(t, { web: true, email: false, desktop: false, mobile: true })

                    await userLib.flipSwitch(getSwitch(page, 'All Notifications', 'Mobile'))
                    await assertAll(page, 'Mobile', 'off')

                    await userLib.flipSwitch(getSwitch(page, 'Mentions in Comments', 'Mobile'))
                    await eventually(async () => assert.equal(await userLib.getSwitchState(getSwitch(page, 'All Notifications', 'Mobile')), 'on',
                        `Expected All Notifications' Mobile on again.`))
                    assert.equal(await userLib.getSwitchState(getSwitch(page, 'Comments on Subscribed Posts', 'Mobile')), 'off',
                        `Expected Comments on Subscribed Posts' Mobile still off.`)
                })
            })
        })
    })

    // ========================================================================
    // MFA
    // ========================================================================

    describe('MFA', function() {

        /**
         * Create the test's user, with Multifactor Authentication disabled,
         * and open the Multifactor Authentication page, from the account menu,
         * in a window of theirs.
         *
         * @param {TestContext} t The test's context.
         *
         * @returns {Promise<Object>} `{ fixture, context, page }`
         */
        const openMultifactorPage = async function(t) {
            await createTestUsers(t, { 'user-mfa': { name: 'Test User MFA' } })
            const window = await openFresh('user-mfa')
            await userLib.openAccountPage(window.page, 'Multifactor Authentication')
            await userLib.getSetupMultifactorButton(window.page).waitFor()
            return window
        }

        /**
         * Create the test's user, with Multifactor Authentication enabled, log
         * in as them through the login page, and open the Multifactor
         * Authentication page.
         *
         * @param {TestContext} t The test's context.
         *
         * @returns {Promise<Object>} `{ fixture, context, page }`
         */
        const openMultifactorPageWithMultifactor = async function(t) {
            await createTestUsers(t, { 'user-mfa': { name: 'Test User MFA', multifactor: 'enabled' } })
            const fixture = getFixture('user-mfa')
            const window = await openLoggedOut({ label: fixture.key })
            await userLib.logInWithMultifactor(window.page, fixture, fixture.multifactorSecret)
            await userLib.openAccountPage(window.page, 'Multifactor Authentication')
            await userLib.getDisableMultifactorButton(window.page).waitFor()
            return { fixture: fixture, ...window }
        }

        it('As a user, I can enable multifactor authentication.', { tags: [ 'smoke-test', 'full-regression' ] }, async function(t) {
            const { page } = await openMultifactorPage(t)

            // Setting it up shows a QR code for an authenticator app, and the
            // secret to enter by hand.
            const secret = await userLib.startMultifactorSetup(page)
            assert.equal(await userLib.getMultifactorQRCode(page).isVisible(), true, `Expected a QR code.`)
            assert.match(secret, /^[A-Z2-7]+=*$/, `Expected a base32 secret: '${secret}'.`)

            // A code that isn't the app's is refused.
            const refused = await userLib.confirmMultifactorSetup(page, await wrongToken(secret))
            assert.equal(refused.ok(), false)
            await userLib.getMultifactorSetupError(page).waitFor()
            assert.equal(await userLib.getRecoveryCodesHeading(page).count(), 0)

            // The app's code confirms it, and the recovery codes are shown.
            const accepted = await userLib.confirmMultifactorSetup(page, await currentToken(secret))
            assert.equal(accepted.ok(), true)
            const codes = await userLib.getRecoveryCodes(page)
            assert.equal(codes.length, 10, `Expected ten recovery codes: ${JSON.stringify(codes)}.`)
            assert.equal(new Set(codes).size, 10, `Expected the recovery codes to differ.`)
        })

        it('As a user, my MFA secret and recovery codes do not leak in application responses after setup.', { tags: [ 'smoke-test', 'full-regression' ] }, async function(t) {
            const { fixture, page, context } = await openMultifactorPage(t)

            // Every API response from here on, as the browser received it.
            const responses = []
            context.on('response', (response) => {
                if ( new URL(response.url()).pathname.startsWith('/api/') ) {
                    responses.push(response.text()
                        .then((body) => ({ method: response.request().method(), path: new URL(response.url()).pathname, body: body }))
                        .catch(() => ({ method: response.request().method(), path: new URL(response.url()).pathname, body: '' })))
                }
            })

            const { secret, recoveryCodes } = await userLib.setUpMultifactor(page)
            await page.getByRole('button', { name: 'Complete Setup', exact: true }).click()
            await userLib.getDisableMultifactorButton(page).waitFor()

            // Use the app, and reload it.
            await openPage(page, '/')
            await postLib.waitForPostList(page)
            await page.reload()
            await getAccountMenuButton(page).waitFor()
            await userLib.openAccountPage(page, 'Multifactor Authentication')
            await userLib.getDisableMultifactorButton(page).waitFor()

            const received = await Promise.all(responses)
            const withSecret = received.filter((response) => response.body.includes(secret))
            assert.deepEqual(withSecret.map((response) => `${response.method} ${response.path}`), [ `PATCH /api/0.0.0/user/${fixture.id}` ],
                `Expected the secret only in the response that started the setup.`)
            for (const code of recoveryCodes) {
                const withCode = received.filter((response) => response.body.includes(code))
                assert.deepEqual(withCode.map((response) => `${response.method} ${response.path}`), [ 'PATCH /api/0.0.0/authentication' ],
                    `Expected recovery code ${code} only in the response that confirmed the setup.`)
            }
        })

        it('As a user, I can set up MFA by manually entering the secret instead of scanning the QR code.', { tags: [ 'full-regression' ] }, async function(t) {
            const { page } = await openMultifactorPage(t)

            // The secret, as shown, is what an authenticator app needs: the
            // code made from it confirms the setup.
            await userLib.startMultifactorSetup(page)
            const shown = await userLib.getMultifactorSecretField(page).inputValue()
            const response = await userLib.confirmMultifactorSetup(page, await currentToken(shown))
            assert.equal(response.ok(), true, `Expected the code made from the secret shown to be accepted.`)
            assert.equal((await userLib.getRecoveryCodes(page)).length, 10)
        })

        it('As a user, I still get notifications as they happen after setting up MFA, without reloading.', { tags: [ 'full-regression' ] }, async function(t) {
            const { page } = await openMultifactorPage(t)
            const secret = await userLib.startMultifactorSetup(page)

            // Finishing the setup replaces the session, which closes the old
            // one's socket. The page opens another by itself.
            const subscribed = waitForNotificationSubscription(page)
            const accepted = await userLib.confirmMultifactorSetup(page, await currentToken(secret))
            assert.equal(accepted.ok(), true)
            await subscribed
        })

        it('As a user, I can cancel MFA setup before confirming and remain without MFA.', { tags: [ 'full-regression' ] }, async function(t) {
            const { page, fixture } = await openMultifactorPage(t)

            await userLib.startMultifactorSetup(page)
            const cancelled = userLib.waitForUserPatch(page)
            await page.getByRole('button', { name: 'Cancel Setup', exact: true }).click()
            await cancelled
            await userLib.getSetupMultifactorButton(page).waitFor()
            assert.equal(await userLib.getMultifactorSecretField(page).count(), 0)

            // Logging in again doesn't ask for a code.
            await logOut(page)
            await logIn(page, fixture)
            assert.equal(await userLib.getMultifactorCodeField(page).count(), 0, `Expected no Multifactor Authentication page.`)
        })

        it('As a user, if I refresh the page mid-setup I can safely restart setup.', { tags: [ 'full-regression' ] }, async function(t) {
            const { page } = await openMultifactorPage(t)
            const first = await userLib.startMultifactorSetup(page)

            // Refreshed, the setup is reset, and its secret is gone.
            const reset = userLib.waitForUserPatch(page)
            await page.reload()
            await reset
            await userLib.getSetupMultifactorButton(page).waitFor()
            assert.equal(await userLib.getMultifactorSecretField(page).count(), 0)

            // Starting again gives a new secret, which sets it up.
            const second = await userLib.startMultifactorSetup(page)
            assert.notEqual(second, first, `Expected a new secret.`)
            const response = await userLib.confirmMultifactorSetup(page, await currentToken(second))
            assert.equal(response.ok(), true)
            assert.equal((await userLib.getRecoveryCodes(page)).length, 10)
        })

        it('As a user, my MFA secret is only shown once, during setup.', { tags: [ 'full-regression' ] }, async function(t) {
            const { page } = await openMultifactorPage(t)
            await userLib.setUpMultifactor(page)
            await page.getByRole('button', { name: 'Complete Setup', exact: true }).click()

            await openPage(page, '/')
            await userLib.openAccountPage(page, 'Multifactor Authentication')
            await userLib.getDisableMultifactorButton(page).waitFor()
            assert.equal(await userLib.getMultifactorSecretField(page).count(), 0, `Expected no secret.`)
            assert.equal(await userLib.getMultifactorQRCode(page).count(), 0, `Expected no QR code.`)

            // Only that it's enabled, and the option to disable it.
            assert.equal(await page.getByText('Multifactor Authentication (MFA) is currently enabled.', { exact: false }).count(), 1)
            assert.equal(await userLib.getDisableMultifactorButton(page).isVisible(), true)
            for (const name of [ 'Setup Multifactor Authentication', 'Confirm Setup', 'Cancel Setup', 'Complete Setup' ]) {
                assert.equal(await page.getByRole('button', { name: name, exact: true }).count(), 0, `Expected no "${name}" button.`)
            }
        })

        it('As a user, my recovery codes are only shown once, during setup.', { tags: [ 'full-regression' ] }, async function(t) {
            const { page } = await openMultifactorPage(t)
            const { recoveryCodes } = await userLib.setUpMultifactor(page)
            await page.getByRole('button', { name: 'Complete Setup', exact: true }).click()
            await userLib.getDisableMultifactorButton(page).waitFor()
            assert.equal(await userLib.getRecoveryCodesHeading(page).count(), 0)

            await openPage(page, '/')
            await userLib.openAccountPage(page, 'Multifactor Authentication')
            await userLib.getDisableMultifactorButton(page).waitFor()
            assert.equal(await userLib.getRecoveryCodesHeading(page).count(), 0, `Expected the recovery codes not to be shown again.`)
            assert.equal(await page.getByText(recoveryCodes[0], { exact: true }).count(), 0)
        })

        it('As a user, my recovery codes are not shown again if I refresh the recovery-codes screen.', { tags: [ 'full-regression' ] }, async function(t) {
            const { page } = await openMultifactorPage(t)
            const { recoveryCodes } = await userLib.setUpMultifactor(page)

            await page.reload()
            await userLib.getDisableMultifactorButton(page).waitFor()
            assert.equal(await userLib.getRecoveryCodesHeading(page).count(), 0, `Expected the recovery codes not to be shown again.`)
            assert.equal(await page.getByText(recoveryCodes[0], { exact: true }).count(), 0)
            assert.equal(await page.getByRole('heading', { name: 'Configure Your MFA Device' }).count(), 0, `Expected not to be left mid-setup.`)
        })

        it('As a user, disabling and re-enabling MFA invalidates my old authenticator entry and old recovery codes.', { tags: [ 'full-regression' ] }, async function(t) {
            const { fixture, page } = await openMultifactorPageWithMultifactor(t)

            await userLib.disableMultifactor(page)
            const { secret } = await userLib.setUpMultifactor(page)
            await page.getByRole('button', { name: 'Complete Setup', exact: true }).click()
            await userLib.getDisableMultifactorButton(page).waitFor()
            await logOut(page)

            // The old authenticator entry's code is refused...
            await submitLogIn(page, fixture)
            await userLib.getMultifactorCodeField(page).waitFor()
            await userLib.submitMultifactorCode(page, await currentToken(fixture.multifactorSecret))
            await userLib.getMultifactorLogInError(page).waitFor()
            assert.equal(await getAccountMenuButton(page).count(), 0)

            // ...and so is an old recovery code...
            await userLib.submitRecoveryCode(page, fixture.recoveryCodes[0])
            await userLib.getMultifactorLogInError(page).waitFor()
            assert.equal(await getAccountMenuButton(page).count(), 0)

            // ...but the new entry's code is accepted.
            await page.getByRole('link', { name: 'MFA token', exact: true }).click()
            await userLib.submitMultifactorCode(page, await currentToken(secret))
            await getAccountMenuButton(page).waitFor()
        })

        it('As a user with MFA enabled, I should be able to disable MFA.', { tags: [ 'full-regression' ] }, async function(t) {
            const { fixture, page } = await openMultifactorPageWithMultifactor(t)

            await userLib.disableMultifactor(page)
            assert.equal(await userLib.getDisableMultifactorButton(page).count(), 0)

            // Logging in again doesn't ask for a code.
            await logOut(page)
            await logIn(page, fixture)
            assert.equal(await userLib.getMultifactorCodeField(page).count(), 0, `Expected no Multifactor Authentication page.`)
        })
    })

    // ========================================================================
    // Security
    // ========================================================================

    describe('Security', function() {

        describe('Change Email', function() {

            it('As a user, I can update my email and am required to confirm new email.', { tags: [ 'smoke-test', 'full-regression' ] }, async function(t) {
                await createTestUsers(t, { 'user-change-email': { name: 'Test User Change Email' } })
                const { page, fixture } = await openFresh('user-change-email')

                // An email like the fixtures', so the account can still be
                // deleted when the test ends.
                const email = userLib.uniqueEmail('changed-email')
                await userLib.openAccountPage(page, 'Change Email')
                await userLib.changeEmail(page, email, fixture.password)

                // The app is limited to asking them to confirm it.
                await page.waitForURL((url) => url.pathname === '/email-confirmation')
                await userLib.waitForEmailConfirmationPage(page)
                assert.equal(await page.getByText(`"${email}"`).count(), 1, `Expected the page to name the new email.`)

                await page.goto('/')
                await page.waitForURL((url) => url.pathname === '/email-confirmation')
                await userLib.waitForEmailConfirmationPage(page)
                assert.equal(await getAccountMenuButton(page).count(), 0, `Expected no way into the app.`)
            })
        })

        describe('Change Password', function() {

            it('As a user, I can change my password.', { tags: [ 'smoke-test', 'full-regression' ] }, async function(t) {
                await createTestUsers(t, { 'user-change-password': { name: 'Test User Change Password' } })
                const { page, fixture } = await openFresh('user-change-password')
                const newPassword = userLib.uniquePassword()
                await userLib.openAccountPage(page, 'Change Password')

                // A confirmation that doesn't match.
                await userLib.submitPasswordChange(page, { newPassword: newPassword, confirmNewPassword: `${newPassword}-not` })
                const confirmLocator = page.getByLabel('Confirm New Password', { exact: true })
                assert.equal(await userLib.getFieldValidity(confirmLocator), 'invalid', `Expected the confirmation to be invalid.`)
                assert.match(await userLib.getFieldDescription(confirmLocator), /Your passwords must match\./)

                // The wrong old password.
                await userLib.submitPasswordChange(page, { confirmNewPassword: newPassword, oldPassword: `${fixture.password}-not` })
                const errorLocator = getErrorDialog(page, 'Attempt to change your password')
                await errorLocator.waitFor()
                assert.equal(await userLib.getPasswordChangedMessage(page).count(), 0)
                await errorLocator.getByRole('button', { name: 'Continue', exact: true }).click()

                // The right one.
                await userLib.changePassword(page, fixture.password, newPassword)
                assert.equal(await userLib.getPasswordChangedMessage(page).isVisible(), true)

                // The old password no longer logs in; the new one does.
                await logOut(page)
                await submitLogIn(page, fixture)
                await getLogInError(page).waitFor()
                assert.equal((await getLogInError(page).innerText()).trim(), 'Login failed.')
                await logIn(page, { email: fixture.email, password: newPassword })
                assert.equal(await getAccountMenuButton(page).isVisible(), true)
            })

            it('As a logged-in user, changing my password logs out my other sessions but keeps the current one.', { tags: [ 'smoke-test', 'full-regression' ] }, async function(t) {
                await createTestUsers(t, { 'user-change-password': { name: 'Test User Change Password' } })
                const browserA = await openFresh('user-change-password')
                const browserB = await openFresh('user-change-password')
                const fixture = browserA.fixture

                await userLib.openAccountPage(browserA.page, 'Change Password')
                await userLib.changePassword(browserA.page, fixture.password, userLib.uniquePassword())

                // Browser A is still logged in...
                await openPage(browserA.page, '/')
                assert.equal(await getAccountMenuButton(browserA.page).isVisible(), true)

                // ...and Browser B isn't.
                await browserB.page.reload()
                await getLogInButton(browserB.page).waitFor()
                assert.equal(await getAccountMenuButton(browserB.page).count(), 0, `Expected Browser B to be logged out.`)
            })

            it('As a user with MFA enabled, changing my password does not bypass MFA on my next login.', { tags: [ 'full-regression' ] }, async function(t) {
                await createTestUsers(t, { 'user-change-password': { name: 'Test User Change Password', multifactor: 'enabled' } })
                const fixture = getFixture('user-change-password')
                const newPassword = userLib.uniquePassword()
                const { page } = await openLoggedOut({ label: fixture.key })

                await userLib.logInWithMultifactor(page, fixture, fixture.multifactorSecret)
                await userLib.openAccountPage(page, 'Change Password')
                await userLib.changePassword(page, fixture.password, newPassword)
                await logOut(page)

                // Logging in with the new password asks for a code, and only
                // the right one lets them in.
                await submitLogIn(page, { email: fixture.email, password: newPassword })
                await userLib.getMultifactorCodeField(page).waitFor()
                await userLib.submitMultifactorCode(page, await wrongToken(fixture.multifactorSecret))
                await userLib.getMultifactorLogInError(page).waitFor()
                assert.equal(await getAccountMenuButton(page).count(), 0)

                await userLib.submitMultifactorCode(page, await currentToken(fixture.multifactorSecret))
                await getAccountMenuButton(page).waitFor()
            })
        })
    })

    // ========================================================================
    // Reset Password
    // ========================================================================

    describe('Reset Password', function() {

        it(`As a user, requesting a reset for an unknown email doesn't reveal whether an account exists.`, { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
            const { page } = await openLoggedOut()

            /**
             * Ask for a reset link for `email`, from the login page's "Forgot
             * password?" link, and get what the page says.
             *
             * @param {string} email
             *
             * @returns {Promise<string>}
             */
            const requestReset = async function(email) {
                await page.goto('/login')
                await page.getByRole('link', { name: 'Forgot password?', exact: true }).click()
                await page.waitForURL((url) => url.pathname === '/reset-password-request')
                await page.getByLabel('Account Email', { exact: true }).fill(email)
                await page.getByRole('button', { name: 'Request Password Reset Link', exact: true }).click()

                const sentLocator = page.getByText('Link sent.  Check your email.', { exact: false })
                await sentLocator.waitFor()
                return await page.locator('#reset-password-request').innerText()
            }

            const unknown = await requestReset(userLib.uniqueEmail('nobody'))
            const known = await requestReset(getFixture('user1').email)
            assert.equal(unknown, known, `Expected the same message for an email with no account as for one with.`)
        })

        it(`As a user who's logged in, asking for a password reset takes me to where I can change my password.`, { tags: [ 'full-regression' ] }, async function() {
            const { page } = await openAs('user1')

            await page.goto('/reset-password-request')
            await page.waitForURL((url) => url.pathname === '/account/security/change-password')
            await page.getByLabel('Old Password', { exact: true }).waitFor()
            await page.getByText('log out and use "Forgot password?" on the login page', { exact: false }).waitFor()
        })
    })

    // ========================================================================
    // Privacy
    //
    // User1 is the Privacy user, who each test creates. User2 is their friend,
    // and lets anyone see their friends and mutual friends. User3 is User2's
    // friend, and not User1's. User4 is no one's friend. User5 is the friend
    // of User1 and User2.
    //
    // So User2 and User1 have User5 as a mutual friend, User3 and User1 have
    // User2, and User5 and User1 have User2. The worker works out mutual
    // friends after a friendship's made, on its own time.
    // ========================================================================

    describe('Privacy', function() {

        let user2 = null
        let user3 = null
        let user4 = null
        let user5 = null

        // The test's own user, from createPrivacyUser().
        let privacyUser = null

        before(async function() {
            user2 = await loginAs('user2')
            user3 = await loginAs('user3')
            user4 = await loginAs('user4')
            user5 = await loginAs('user5')

            await makeFriends(user2.session, user2.user.id, user3.session, user3.user.id)
            await makeFriends(user2.session, user2.user.id, user5.session, user5.user.id)

            await patchUser(user2.session, user2.user.id, { id: user2.user.id, privacyViewFriends: 'public', privacyViewMutualFriends: 'public' })
        })

        /**
         * Create the test's Privacy user, and make User2 and User5 their
         * friends.
         *
         * @param {TestContext} t The test's context.
         *
         * @returns {Promise<void>}
         */
        const createPrivacyUser = async function(t) {
            await createTestUsers(t, { 'user-privacy': { name: 'Test User Privacy' } })
            privacyUser = await loginAs('user-privacy')
            await makeFriends(privacyUser.session, privacyUser.user.id, user2.session, user2.user.id)
            await makeFriends(privacyUser.session, privacyUser.user.id, user5.session, user5.user.id)
        }

        /**
         * As the Privacy user, choose `option` for `label` from the Privacy
         * page, in a fresh window.
         *
         * @param {string} label
         * @param {string} option   'Just You', 'Friends', 'Friends of
         * Friends' or 'Anyone'.
         *
         * @returns {Promise<void>}
         */
        const choose = async function(label, option) {
            const { page } = await openFresh('user-privacy')
            await userLib.openAccountPage(page, 'Privacy')
            await userLib.choosePrivacy(page, label, option)
        }

        /**
         * As `viewer`, open the Privacy user's profile, and get it.
         *
         * @param {Object} viewer   As loginAs() returns them.
         *
         * @returns {Promise<Locator>}
         */
        const openProfileAs = async function(viewer) {
            const { page } = await openAs(viewer.fixture.key)
            await userLib.openProfile(page, privacyUser.user)
            const profileLocator = userLib.getProfile(page, privacyUser.user)
            await userLib.getProfileName(profileLocator).waitFor()
            return profileLocator
        }

        /**
         * Make sure the worker has worked out the mutual friends the others
         * have with the Privacy user, so a profile that doesn't show them
         * isn't just early: with the Privacy user's mutual friends open to
         * anyone, through the API, wait for User2, User3 and User5 to see
         * them.
         *
         * @returns {Promise<void>}
         */
        const waitForMutualFriends = async function() {
            await patchUser(privacyUser.session, privacyUser.user.id, { id: privacyUser.user.id, privacyViewMutualFriends: 'public' })
            for (const viewer of [ user2, user3, user5 ]) {
                await eventually(async () => {
                    const profileLocator = await openProfileAs(viewer)
                    assert.equal(await userLib.getMutualFriendsLink(profileLocator).count(), 1, `Expected ${viewer.fixture.key} to see their mutual friends with the Privacy user.`)
                }, { timeout: NOTIFICATION_TIMEOUT, interval: 1000 })
            }
        }

        /**
         * Assert who sees the Privacy user's mutual friends on their profile.
         *
         * @param {Object} expected `{ user2, user3, user4, user5 }`, each
         * true or false.
         *
         * @returns {Promise<void>}
         */
        const assertMutualFriendsShown = async function(expected) {
            for (const [ name, viewer ] of Object.entries({ user2, user3, user4, user5 })) {
                const profileLocator = await openProfileAs(viewer)
                assert.equal(await userLib.getMutualFriendsLink(profileLocator).count(), expected[name] ? 1 : 0,
                    `Expected ${name} ${expected[name] ? 'to see' : 'not to see'} their mutual friends with the Privacy user.`)
            }
        }

        it(`As a user, I can turn "Who can see your friends?" to "Just Me" to hide my friends list.`, { tags: [ 'smoke-test', 'full-regression' ] }, async function(t) {
            await createPrivacyUser(t)
            await choose('Who can see your friends?', 'Just You')

            for (const viewer of [ user2, user3, user4, user5 ]) {
                const { page } = await openAs(viewer.fixture.key)
                await userLib.openProfileFriends(page, privacyUser.user)
                assert.equal(await userLib.getFriendsHiddenMessage(page).count(), 1, `Expected ${viewer.fixture.key} not to see the friends list.`)
                assert.equal(await userLib.getUserBadge(page, user2.user).count(), 0)
            }
        })

        it(`As a user, I can turn "Who can see your mutual friends?" to "Just me" to hide my mutual friends.`, { tags: [ 'smoke-test', 'full-regression' ] }, async function(t) {
            await createPrivacyUser(t)
            await waitForMutualFriends()
            await choose('Who can see your mutual friends?', 'Just You')
            await assertMutualFriendsShown({ user2: false, user3: false, user4: false, user5: false })
        })

        it(`As a user, I can turn "Who can see your mutual friends?" to "Friends" to show mutual friends to my friends.`, { tags: [ 'full-regression' ] }, async function(t) {
            await createPrivacyUser(t)
            await waitForMutualFriends()
            await choose('Who can see your mutual friends?', 'Friends')
            await assertMutualFriendsShown({ user2: true, user3: false, user4: false, user5: true })
        })

        it(`As a user, I can turn "Who can see your mutual friends?" to "Friends of Friends" to show my mutual friends to friends of my friends.`, { tags: [ 'full-regression' ] }, async function(t) {
            await createPrivacyUser(t)
            await waitForMutualFriends()
            await choose('Who can see your mutual friends?', 'Friends of Friends')
            await assertMutualFriendsShown({ user2: true, user3: true, user4: false, user5: true })
        })

        it(`As a user, I can turn "Who can see your mutual friends?" to "Anyone" to show my mutual friends.`, { tags: [ 'full-regression' ] }, async function(t) {
            await createPrivacyUser(t)
            // Start from no one, so choosing Anyone changes it.
            await waitForMutualFriends()
            await patchUser(privacyUser.session, privacyUser.user.id, { id: privacyUser.user.id, privacyViewMutualFriends: 'me' })
            await choose('Who can see your mutual friends?', 'Anyone')
            await assertMutualFriendsShown({ user2: true, user3: true, user4: false, user5: true })
        })
    })

    // ========================================================================
    // Site admin
    // ========================================================================

    describe('Site admin', function() {

        /**
         * As the site admin, open the admin user list, find `fixture` by
         * email, and get their row.
         *
         * @param {Object} fixture  As getFixture() gives it.
         *
         * @returns {Promise<Locator>}
         */
        const findInAdminList = async function(fixture) {
            const { page } = await openAs('user-site-admin')
            await openPage(page, '/')
            await userLib.openAdminUserList(page)
            await userLib.searchAdminUserList(page, 'Email', fixture.email)
            const rowLocator = userLib.getAdminUserRow(page, fixture)
            assert.equal(await rowLocator.count(), 1, `Expected ${fixture.key} in the admin user list.`)
            return rowLocator
        }

        /**
         * Assert what a user's row says their status is, once it's caught up.
         *
         * @param {Locator} rowLocator
         * @param {string} status
         *
         * @returns {Promise<void>}
         */
        const assertStatus = async function(rowLocator, status) {
            await eventually(async () => assert.equal((await userLib.getAdminUserRowValues(rowLocator.page(), rowLocator)).Status, status))
        }

        it(`As a site admin, I can confirm a user who hasn't confirmed their email.`, { tags: [ 'full-regression' ] }, async function(t) {
            await createTestUsers(t, { 'user-confirm': { name: 'Test User Confirm', status: 'unconfirmed' } })
            const fixture = getFixture('user-confirm')
            const rowLocator = await findInAdminList(fixture)

            assert.deepEqual(await userLib.openAdminUserMenu(rowLocator), [ 'Confirm', 'Delete' ])
            await userLib.takeAdminUserAction(rowLocator, 'Confirm')
            await assertStatus(rowLocator, 'confirmed')

            // They log in, and aren't asked to confirm their email.
            const { page } = await openLoggedOut({ label: fixture.key })
            await logIn(page, fixture)
            assert.notEqual(new URL(page.url()).pathname, '/email-confirmation')
            assert.equal(await getAccountMenuButton(page).isVisible(), true)
        })

        it('As a site admin, banning a user logs them out everywhere and stops them logging in.', { tags: [ 'full-regression' ] }, async function(t) {
            await createTestUsers(t, { 'user-ban': { name: 'Test User Ban' } })
            const user = await openFresh('user-ban')
            const fixture = user.fixture

            const rowLocator = await findInAdminList(fixture)
            await userLib.takeAdminUserAction(rowLocator, 'Ban')
            await assertStatus(rowLocator, 'banned')

            // Their window is logged out as soon as it asks for anything...
            await user.page.reload()
            await getLogInButton(user.page).waitFor()
            assert.equal(await getAccountMenuButton(user.page).count(), 0)

            // ...and they can't log in again.
            await submitLogIn(user.page, fixture)
            await getLogInError(user.page).waitFor()
            assert.equal((await getLogInError(user.page).innerText()).trim(), 'Login failed.')
        })

        it('As a site admin, unbanning a user lets them log in again.', { tags: [ 'full-regression' ] }, async function(t) {
            await createTestUsers(t, { 'user-unban': { name: 'Test User Unban', status: 'banned' } })
            const fixture = getFixture('user-unban')

            const rowLocator = await findInAdminList(fixture)
            assert.deepEqual(await userLib.openAdminUserMenu(rowLocator), [ 'Unban', 'Delete' ])
            await userLib.takeAdminUserAction(rowLocator, 'Unban')
            await assertStatus(rowLocator, 'confirmed')

            const { page } = await openLoggedOut({ label: fixture.key })
            await logIn(page, fixture)
            assert.equal(await getAccountMenuButton(page).isVisible(), true)
        })

        it(`As a site moderator, I can't change another user's account status.`, { tags: [ 'full-regression' ] }, async function() {
            const fixture = getFixture('user1')
            const { page } = await openAs('user-site-moderator')

            await page.goto(`/admin/user/${fixture.id}`)
            const profileLocator = userLib.getProfile(page, fixture)
            await userLib.getProfileName(profileLocator).waitFor()
            assert.equal((await userLib.getProfileName(profileLocator).innerText()).trim(), fixture.name)

            for (const action of [ 'Ban', 'Unban', 'Confirm', 'Delete' ]) {
                assert.equal(await page.getByRole('button', { name: action, exact: true }).count(), 0, `Expected no ${action} button.`)
                assert.equal(await page.getByRole('menuitem', { name: action, exact: true }).count(), 0, `Expected no ${action} action.`)
            }
            assert.equal(await page.getByRole('main').getByRole('button', { name: 'More options', exact: true }).count(), 0, `Expected no menu of actions.`)
        })
    })

    // ========================================================================
    // Notices
    // ========================================================================

    describe('Notices', function() {

        it('As a user, dismissing the welcome notice is remembered.', { tags: [ 'full-regression' ] }, async function(t) {
            await createTestUsers(t, {
                'user-welcome': { name: 'Test User Welcome', notices: { termsOfService: true, welcomeNotice: false } }
            })
            const fixture = getFixture('user-welcome')
            const { page } = await openLoggedOut({ label: fixture.key })

            await logIn(page, fixture)
            const noticeLocator = userLib.getWelcomeNotice(page)
            await noticeLocator.waitFor()
            await userLib.closeWelcomeNotice(page)

            // Not shown again after a reload...
            await page.reload()
            await postLib.waitForPostList(page)
            assert.equal(await noticeLocator.count(), 0, `Expected no welcome notice after a reload.`)

            // ...or logged in again, in another browser.
            await logOut(page)
            const other = await openLoggedOut({ label: `${fixture.key}-again` })
            await logIn(other.page, fixture)
            await postLib.waitForPostList(other.page)
            assert.equal(await userLib.getWelcomeNotice(other.page).count(), 0, `Expected no welcome notice in another browser.`)
        })
    })
})
