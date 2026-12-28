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
 * Update GroupSubscription: documentation/testing/test-cases/GroupSubscription/update/
 *
 * The Smoke Test's cases, and the cases of what each setting sends. The rest
 * ask the API for changes the bell never offers, so they're for the
 * integration tests. Each test has a group of its own, made through the API
 * with User3 as its admin and User1 and User2 as its plain members.
 *
 * Many of the cases confirm that User1 is not notified of something. The
 * worker sends notifications on its own time, so not having one could only
 * mean it hasn't got to it yet. So in those tests User3 is set to be
 * notified of the same thing: the worker sends all the notifications of a
 * post, or of a comment, together, so once User3's is there, User1's would
 * be too.
 *
 * Each test is tagged with every suite it's in (see ../../lib/suites.js):
 * all of them 'full-regression', and the Smoke Test's cases 'smoke-test'
 * too.
 ******************************************************************************/

const { describe, it, before, after, afterEach } = require('node:test')
const assert = require('node:assert/strict')

const { loginAs } = require('../../../lib/authentication')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../lib/testUsers')
const { createGroup, getGroupBySlug, deleteGroup, addConfirmedMember } = require('../../../lib/groups')
const { setGroupSubscription } = require('../../../lib/groupSubscriptions')
const { createGroupPost } = require('../../../lib/posts')
const { addComment } = require('../../../lib/postComments')

const { startBrowser, stopBrowser, openAs, cleanUp } = require('../../lib/browser')
const { checkSuite } = require('../../lib/suites')
const { openPage, getNotifications, openNotifications, waitForNotification } = require('../../lib/app')
const { eventually } = require('../../lib/wait')
const groupLib = require('../../lib/groups')
const groupModerationLib = require('../../lib/groupModerations')
const groupSubscriptionLib = require('../../lib/groupSubscriptions')
const postLib = require('../../lib/posts')
const commentLib = require('../../lib/comments')

describe('Update GroupSubscription', function() {

    // API sessions, for setting up and cleaning up.
    let user1 = null
    let user2 = null
    let user3 = null

    // The groups the tests make through the API, and the slugs of those User1
    // creates in the browser, to delete when the file is done. Deleting a
    // group deletes its posts, comments, members and their notification
    // settings.
    const groups = []
    const createdInBrowser = []

    before(async function() {
        await startBrowser()

        await createSuiteUsers({
            'user1': { name: 'Test User1' },
            'user2': { name: 'Test User2' },
            'user3': { name: 'Test User3' }
        })

        user1 = await loginAs('user1')
        user2 = await loginAs('user2')
        user3 = await loginAs('user3')
    })

    afterEach(async function(t) {
        await cleanUp(t)
        checkSuite(t)
    })

    after(async function() {
        await stopBrowser()

        if ( user3 ) {
            for (const group of groups) {
                await deleteGroup(user3.session, group.id)
            }
        }
        if ( user1 ) {
            for (const slug of createdInBrowser) {
                const group = await getGroupBySlug(user1.session, slug)
                if ( group !== null ) {
                    await deleteGroup(user1.session, group.id)
                }
            }
        }
        await deleteSuiteUsers()
    })

    /**
     * Make a group of User3's that anyone can see, through the API, with
     * User1 and User2 as its plain members.
     *
     * @param {string} label What the case calls it: 'Public Group', ...
     * @param {string} [postPermissions='members'] Who may post in it:
     * 'members', or 'approval' for a group whose posts need approval.
     *
     * @returns {Promise<Group>}
     */
    const createTestGroup = async function(label, postPermissions = 'members') {
        const title = `${label} ${groupLib.uniqueTag()}`
        const group = await createGroup(user3.session, {
            type: 'open',
            postPermissions: postPermissions,
            title: title,
            slug: title.toLowerCase().replaceAll(' ', '-')
        })
        groups.push(group)

        for (const member of [ user1, user2 ]) {
            await addConfirmedMember(user3.session, member.session, group.id, member.user.id)
        }
        return group
    }

    /**
     * Open `group`'s page, choose `setting` from its bell, and assert that
     * the bell shows it, then and on a fresh page.
     *
     * @param {Page} page
     * @param {Group} group
     * @param {string} setting 'Posts', 'Mentions and Replies' or
     * 'Unsubscribe'.
     *
     * @returns {Promise<void>}
     */
    const changeSetting = async function(page, group, setting) {
        await groupLib.openGroup(page, group)
        await groupSubscriptionLib.chooseSetting(page, setting)
        await eventually(async () => {
            assert.equal(await groupSubscriptionLib.getSetting(page), setting)
        })

        await groupLib.openGroup(page, group)
        assert.equal(await groupSubscriptionLib.getSetting(page), setting)
    }

    /**
     * Post `text` in `group`, from its page.
     *
     * @param {Page} page
     * @param {Group} group
     * @param {string} text
     *
     * @returns {Promise<Locator>} The post, on the group's feed.
     */
    const postInGroup = async function(page, group, text) {
        await groupLib.openGroup(page, group)
        await groupLib.openGroupPostForm(page, group)
        await groupLib.getGroupPostFormTextbox(page, group).fill(text)
        await postLib.submitPost(page, `/group/${group.slug}`)
        await postLib.waitForPostList(page)

        // Found by the start of it: a mention in it shows as the user's name.
        const postLocator = postLib.getPostByText(page, text.split('@')[0].trim())
        assert.equal(await postLocator.count(), 1, `Expected the post on the group's feed.`)
        return postLocator
    }

    /**
     * Open the page of the post in `group` with this id, where its comments
     * are, and get the post.
     *
     * @param {Page} page
     * @param {Group} group
     * @param {string} postId
     *
     * @returns {Promise<Locator>}
     */
    const openPermalink = async function(page, group, postId) {
        await openPage(page, `/group/${group.slug}/${postId}`)
        await postLib.waitForPermalinkPage(page)
        const postLocator = postLib.getPostById(page, postId)
        assert.equal(await postLocator.count(), 1, `Expected the post on its permalink.`)
        return postLocator
    }

    /**
     * Get the notifications of new posts in `group`, once the notification
     * menu is open.
     *
     * @param {Page} page
     * @param {Group} group
     *
     * @returns {Locator}
     */
    const getNewPostNotifications = function(page, group) {
        return getNotifications(page, groupSubscriptionLib.newPostNotificationText(group))
    }

    /**
     * Wait for User3, who the test has set to "Posts", to be notified of the
     * only post in `group`. The worker has then sent everyone's notifications
     * of it.
     *
     * @param {Page} user3sPage
     * @param {Group} group
     *
     * @returns {Promise<void>}
     */
    const waitForUser3sNewPostNotification = async function(user3sPage, group) {
        const notificationLocator = getNewPostNotifications(user3sPage, group)
        await waitForNotification(user3sPage, notificationLocator)
        assert.equal(await notificationLocator.count(), 1, `Expected User3 to be notified of the post once.`)
    }

    /**
     * Assert that the user whose window `page` is gets one notification of a
     * new post in `group`, and that it opens the post that says `text`.
     *
     * @param {Page} page
     * @param {Group} group
     * @param {string} text
     *
     * @returns {Promise<void>}
     */
    const assertNotifiedOfNewPost = async function(page, group, text) {
        const notificationLocator = getNewPostNotifications(page, group)
        await waitForNotification(page, notificationLocator)
        assert.equal(await notificationLocator.count(), 1, `Expected one notification of the new post.`)

        // The notification doesn't say which post it's about, so follow it.
        await notificationLocator.click()
        await page.waitForURL((url) => url.pathname.startsWith(`/group/${group.slug}/`))
        await postLib.waitForPermalinkPage(page)
        const postId = new URL(page.url()).pathname.split('/').pop()
        const postLocator = postLib.getPostById(page, postId)
        assert.equal(await postLib.getPostContent(postLocator).innerText(), text)
    }

    it('As a member, I can get notified of every new post in a group.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const group = await createTestGroup('Public Group')
        const text = postLib.uniqueText(`User2's post`)
        const member = await openAs('user1')
        const poster = await openAs('user2')

        await changeSetting(member.page, group, 'Posts')
        await postInGroup(poster.page, group, text)
        await assertNotifiedOfNewPost(member.page, group, text)
    })

    it('As a member, I can unsubscribe from a group.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const group = await createTestGroup('Public Group')
        // Set to be notified of everything, until User1 unsubscribes.
        await setGroupSubscription(user1.session, group.id, 'posts')
        await setGroupSubscription(user3.session, group.id, 'posts')
        const text = `${postLib.uniqueText('Hi')} @${user1.fixture.username}, this is for you.`
        const member = await openAs('user1')
        const poster = await openAs('user2')
        const witness = await openAs('user3')

        await changeSetting(member.page, group, 'Unsubscribe')

        // User2 posts, and mentions User1. User3 is notified of the post...
        await postInGroup(poster.page, group, text)
        await waitForUser3sNewPostNotification(witness.page, group)

        // ...and User1 is notified of neither the post nor the mention.
        await openNotifications(member.page)
        assert.equal(await getNewPostNotifications(member.page, group).count(), 0, `Expected User1 not to be notified of the post.`)
        const mentionLocator = getNotifications(member.page, postLib.mentionNotificationText(user2.fixture.name, text))
        assert.equal(await mentionLocator.count(), 0, `Expected User1 not to be notified of the mention.`)
    })

    describe('Default setting', function() {

        // A to-do until the bug is fixed: see
        // documentation/issues/GroupSubscription/bug/new-group-subscriptions-are-saved-without-a-status.md.
        it('As a new member, my notification setting starts at "Mentions and Replies".', {
            tags: [ 'full-regression' ],
            todo: `A new member's notification setting is saved as null, so their bell says 'Group subscription: null'.`
        }, async function() {
            const group = await createTestGroup('Public Group')
            // Not the setting a new member starts with, so that the test can
            // tell a new setting from the old one kept.
            await setGroupSubscription(user2.session, group.id, 'posts')
            const creator = await openAs('user1')
            const member = await openAs('user2')

            // User1 creates a group.
            await openPage(creator.page, '/groups')
            await groupLib.openGroupForm(creator.page)
            await groupLib.getTitleField(creator.page).fill(`New Group ${groupLib.uniqueTag()}`)
            createdInBrowser.push(await groupLib.getUrlField(creator.page).inputValue())
            await groupLib.getAboutField(creator.page).fill('A group to see the notification setting its creator gets.')
            await groupLib.submitGroupForm(creator.page)
            await groupSubscriptionLib.getBell(creator.page).waitFor()
            assert.equal(await groupSubscriptionLib.getSetting(creator.page), 'Mentions and Replies')

            // User2 leaves the Public Group, and joins it again.
            await groupLib.openGroup(member.page, group)
            await groupLib.leaveGroup(member.page)
            await groupLib.openGroup(member.page, group)
            await groupLib.joinGroup(member.page)
            await groupSubscriptionLib.getBell(member.page).waitFor()
            assert.equal(await groupSubscriptionLib.getSetting(member.page), 'Mentions and Replies')
        })
    })

    describe('What each setting sends', function() {

        it(`As a member set to "Mentions and Replies", I'm told about mentions and replies but not new posts.`, { tags: [ 'full-regression' ] }, async function() {
            const group = await createTestGroup('Public Group')
            await setGroupSubscription(user1.session, group.id, 'posts')
            await setGroupSubscription(user3.session, group.id, 'posts')
            const member = await openAs('user1')
            const poster = await openAs('user2')
            const witness = await openAs('user3')

            await changeSetting(member.page, group, 'Mentions and Replies')

            // User2 posts, without mentioning User1. User3 is notified...
            await postInGroup(poster.page, group, postLib.uniqueText(`User2's post`))
            await waitForUser3sNewPostNotification(witness.page, group)

            // ...and User1 isn't.
            await openNotifications(member.page)
            assert.equal(await getNewPostNotifications(member.page, group).count(), 0, `Expected User1 not to be notified of the post.`)

            // User2 posts again, mentioning User1, who's notified of the
            // mention, and only of the mention.
            const text = `${postLib.uniqueText('Hi')} @${user1.fixture.username}, this is for you.`
            await postInGroup(poster.page, group, text)
            const mentionLocator = getNotifications(member.page, postLib.mentionNotificationText(user2.fixture.name, text))
            await waitForNotification(member.page, mentionLocator)
            assert.equal(await mentionLocator.count(), 1, `Expected one notification of the mention.`)
            assert.equal(await getNewPostNotifications(member.page, group).count(), 0, `Expected User1 to be notified of the mention, not of the new post.`)
        })

        it(`As a member, I'm not notified of my own posts.`, { tags: [ 'full-regression' ] }, async function() {
            const group = await createTestGroup('Public Group')
            await setGroupSubscription(user3.session, group.id, 'posts')
            const member = await openAs('user1')
            const witness = await openAs('user3')

            await changeSetting(member.page, group, 'Posts')

            // User1 posts. User3 is notified, and User1 isn't.
            await postInGroup(member.page, group, postLib.uniqueText(`User1's post`))
            await waitForUser3sNewPostNotification(witness.page, group)
            await openNotifications(member.page)
            assert.equal(await getNewPostNotifications(member.page, group).count(), 0, `Expected User1 not to be notified of their own post.`)
        })

        it(`As a member set to "Posts", I'm told about a post that needed approval only once it's approved.`, { tags: [ 'full-regression' ] }, async function() {
            const group = await createTestGroup('Approval Group', 'approval')
            await setGroupSubscription(user1.session, group.id, 'posts')
            const text = postLib.uniqueText(`User2's post`)
            const member = await openAs('user1')
            const poster = await openAs('user2')
            const admin = await openAs('user3')

            // User2's post waits for approval. User3, the group's admin, is
            // told it's waiting...
            const heldLocator = await postInGroup(poster.page, group, text)
            const heldStatusLocator = groupModerationLib.getPostModerationStatus(heldLocator)
            assert.equal(await groupModerationLib.getModerationStatusText(heldStatusLocator), 'pending')
            const postId = await heldLocator.getAttribute('id')
            await waitForNotification(admin.page, getNotifications(admin.page, groupModerationLib.flaggedPostNotificationText(group)))

            // ...and User1 isn't told of it.
            await openNotifications(member.page)
            assert.equal(await getNewPostNotifications(member.page, group).count(), 0, `Expected User1 not to be notified of a pending post.`)

            // User3 approves it, and now User1 is: once, so not before.
            const pendingLocator = await openPermalink(admin.page, group, postId)
            const pendingStatusLocator = groupModerationLib.getPostModerationStatus(pendingLocator)
            await groupModerationLib.moderate(pendingStatusLocator, 'Approve')
            await assertNotifiedOfNewPost(member.page, group, text)
        })
    })

    describe('Unsubscribing', function() {

        it(`As a member, unsubscribing from a group stops my notifications for posts in it I'd subscribed to.`, { tags: [ 'full-regression' ] }, async function() {
            const group = await createTestGroup('Public Group')
            // Notifications quote the first 20 characters of a post or a
            // comment, so each starts with a short uniqueText().
            const postText = postLib.uniqueText('Post')
            const firstComment = postLib.uniqueText('One')
            const secondComment = postLib.uniqueText('Two')
            const thirdComment = postLib.uniqueText('Three')
            const author = await openAs('user1')
            const commenter = await openAs('user2')
            const witness = await openAs('user3')

            /**
             * Get the notification User1 gets of User2's comment on their
             * post, once the notification menu is open.
             *
             * @param {string} comment
             *
             * @returns {Locator}
             */
            const getUser1sNotification = function(comment) {
                return getNotifications(author.page, commentLib.authorNotificationText({
                    commenter: user2.fixture.name, comment: comment, post: postText
                }))
            }

            // User1 posts, which subscribes them to the post, so they're
            // notified of User2's comment on it.
            const postedLocator = await postInGroup(author.page, group, postText)
            const postId = await postedLocator.getAttribute('id')
            await commentLib.commentOn(await openPermalink(commenter.page, group, postId), firstComment)
            await waitForNotification(author.page, getUser1sNotification(firstComment))
            assert.equal(await getUser1sNotification(firstComment).count(), 1, `Expected User1 to be notified of the first comment.`)

            // User1 unsubscribes from the group. User2 comments again. User3,
            // whose own comment subscribed them to the post, is notified...
            await changeSetting(author.page, group, 'Unsubscribe')
            await addComment(user3.session, postId, postLib.uniqueText('Mine'))
            await commentLib.commentOn(await openPermalink(commenter.page, group, postId), secondComment)
            await waitForNotification(witness.page, getNotifications(witness.page, commentLib.subscriberNotificationText({
                commenter: user2.fixture.name, comment: secondComment, post: postText
            })))

            // ...and User1 isn't.
            await openNotifications(author.page)
            assert.equal(await getUser1sNotification(firstComment).count(), 1, `Expected User1's earlier notification.`)
            assert.equal(await getUser1sNotification(secondComment).count(), 0, `Expected User1 not to be notified of the second comment.`)

            // User1 subscribes to the post itself, still unsubscribed from
            // the group, and is notified of the next comment.
            await postLib.subscribeToPost(await openPermalink(author.page, group, postId))
            await commentLib.commentOn(await openPermalink(commenter.page, group, postId), thirdComment)
            await waitForNotification(author.page, getUser1sNotification(thirdComment))
            assert.equal(await getUser1sNotification(thirdComment).count(), 1, `Expected User1 to be notified of the third comment.`)
            assert.equal(await getUser1sNotification(secondComment).count(), 0, `Expected User1 still not to be notified of the second comment.`)
        })

        it(`As a member unsubscribed from a group, commenting on a post in it doesn't subscribe me to the post.`, { tags: [ 'full-regression' ] }, async function() {
            const group = await createTestGroup('Public Group')
            const post = await createGroupPost(user2.session, user2.user.id, group.id, group.type, {
                content: postLib.uniqueText('Post')
            })
            const comment = postLib.uniqueText('Reply')
            const member = await openAs('user1')
            const author = await openAs('user2')
            const witness = await openAs('user3')

            /**
             * Get the notification a subscriber to the post gets of User2's
             * comment, once the notification menu is open.
             *
             * @param {Page} page The subscriber's.
             *
             * @returns {Locator}
             */
            const getSubscriberNotification = function(page) {
                return getNotifications(page, commentLib.subscriberNotificationText({
                    commenter: user2.fixture.name, comment: comment, post: post.content
                }))
            }

            // User1 unsubscribes from the group, and comments on User2's
            // post. So does User3, who hasn't unsubscribed, so their comment
            // subscribes them to the post.
            await changeSetting(member.page, group, 'Unsubscribe')
            await commentLib.commentOn(await openPermalink(member.page, group, post.id), postLib.uniqueText('First'))
            await addComment(user3.session, post.id, postLib.uniqueText('Next'))

            // User2 comments. User3 is notified, and User1 isn't.
            await commentLib.commentOn(await openPermalink(author.page, group, post.id), comment)
            await waitForNotification(witness.page, getSubscriberNotification(witness.page))
            await openNotifications(member.page)
            assert.equal(await getSubscriberNotification(member.page).count(), 0, `Expected User1 not to be notified of the comment.`)

            // The post's menu offers User1 to subscribe, since they aren't.
            const postLocator = await openPermalink(member.page, group, post.id)
            await postLib.openPostMenu(postLocator)
            const menuItemsLocator = postLib.getPostMenuItems(postLocator)
            assert.equal(await menuItemsLocator.filter({ hasText: /^\s*Subscribe\s*$/ }).count(), 1, `Expected the post's menu to offer to subscribe.`)
            assert.equal(await menuItemsLocator.filter({ hasText: /^\s*Unsubscribe\s*$/ }).count(), 0, `Expected the post's menu not to offer to unsubscribe.`)
        })
    })
})
