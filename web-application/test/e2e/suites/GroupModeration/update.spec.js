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
 * Update GroupModeration: documentation/testing/test-cases/GroupModeration/update/
 *
 * Every case but the permission matrix, and reversing a decision, which the
 * UI doesn't offer: approving and rejecting flagged posts and comments, from
 * the moderation queue and from the post, what an approved or rejected post
 * or comment shows, and who's told. Each test moderates a group of its own,
 * made through the API with User1 as its admin and User2 as its moderator,
 * and flags what's to be moderated through the API, unless the case flags
 * it.
 *
 * Each test is tagged with every suite it's in (see ../../lib/suites.js):
 * all of them 'full-regression', and the Smoke Test's cases 'smoke-test'
 * too.
 ******************************************************************************/

const { describe, it, before, after, afterEach } = require('node:test')
const assert = require('node:assert/strict')

const { loginAs } = require('../../../lib/authentication')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../lib/testUsers')
const {
    createGroup,
    deleteGroup,
    addConfirmedMember,
    setGroupMemberRole
} = require('../../../lib/groups')
const { createGroupPost } = require('../../../lib/posts')
const { addComment } = require('../../../lib/postComments')
const { flagForGroup } = require('../../../lib/groupModerations')

const { startBrowser, stopBrowser, openAs, cleanUp } = require('../../lib/browser')
const { checkSuite } = require('../../lib/suites')
const { openPage, getNotifications, waitForNotification } = require('../../lib/app')
const groupLib = require('../../lib/groups')
const groupModerationLib = require('../../lib/groupModerations')
const postLib = require('../../lib/posts')
const commentLib = require('../../lib/comments')

describe('Update GroupModeration', function() {

    // API sessions, for setting up and cleaning up.
    let user1 = null
    let user2 = null
    let user3 = null
    let user6 = null
    let user7 = null

    // The groups the tests make, to delete when the file is done. Deleting a
    // group deletes its posts, comments, members and moderation.
    const groups = []

    before(async function() {
        await startBrowser()

        await createSuiteUsers({
            'user1': { name: 'Test User1' },
            'user2': { name: 'Test User2' },
            'user3': { name: 'Test User3' },
            'user6': { name: 'Test User6' },
            'user7': { name: 'Test User7' }
        })

        user1 = await loginAs('user1')
        user2 = await loginAs('user2')
        user3 = await loginAs('user3')
        user6 = await loginAs('user6')
        user7 = await loginAs('user7')
    })

    afterEach(async function(t) {
        await cleanUp(t)
        checkSuite(t)
    })

    after(async function() {
        await stopBrowser()

        if ( user1 ) {
            for (const group of groups) {
                await deleteGroup(user1.session, group.id)
            }
        }
        await deleteSuiteUsers()
    })

    /**
     * Make a Public Group of User1's, through the API, with User2 as its
     * moderator and `members` as its plain members.
     *
     * @param {Object[]} members Its plain members, as loginAs() returns
     * them.
     *
     * @returns {Promise<Group>}
     */
    const createTestGroup = async function(members) {
        const title = `Public Group ${groupLib.uniqueTag()}`
        const group = await createGroup(user1.session, {
            type: 'open',
            title: title,
            slug: title.toLowerCase().replaceAll(' ', '-')
        })
        groups.push(group)

        await addConfirmedMember(user1.session, user2.session, group.id, user2.user.id)
        await setGroupMemberRole(user1.session, group.id, user2.user.id, 'moderator')
        for (const member of members) {
            await addConfirmedMember(user1.session, member.session, group.id, member.user.id)
        }
        return group
    }

    /**
     * Post in `group`, through the API, as `author`.
     *
     * @param {Object} author As loginAs() returns them.
     * @param {Group} group
     * @param {string} label What the post is, for its text.
     *
     * @returns {Promise<Post>}
     */
    const createTestPost = async function(author, group, label) {
        return await createGroupPost(author.session, author.user.id, group.id, group.type, {
            content: postLib.uniqueText(label)
        })
    }

    /**
     * Open `group`'s feed and get `post` on it, which the test expects to be
     * there.
     *
     * @param {Page} page
     * @param {Group} group
     * @param {Post} post
     *
     * @returns {Promise<Locator>}
     */
    const openPostInGroup = async function(page, group, post) {
        await groupLib.openGroup(page, group)
        await postLib.waitForPostList(page)
        const postLocator = postLib.getPostById(page, post.id)
        assert.equal(await postLocator.count(), 1, `Expected the post on ${group.title}'s feed.`)
        return postLocator
    }

    /**
     * Open `post`'s permalink, in `group`, where its comments are shown, and
     * get the post.
     *
     * @param {Page} page
     * @param {Group} group
     * @param {Post} post
     *
     * @returns {Promise<Locator>}
     */
    const openPermalink = async function(page, group, post) {
        await openPage(page, `/group/${group.slug}/${post.id}`)
        await postLib.waitForPermalinkPage(page)
        const postLocator = postLib.getPostById(page, post.id)
        assert.equal(await postLocator.count(), 1, `Expected the post on its permalink.`)
        return postLocator
    }

    /**
     * Assert that the group page open on `page` doesn't show `post` on its
     * feed.
     *
     * @param {Page} page
     * @param {Post} post
     *
     * @returns {Promise<void>}
     */
    const assertNotOnFeed = async function(page, post) {
        await postLib.waitForPostList(page)
        assert.equal(await postLib.getPostById(page, post.id).count(), 0, `Expected the post not to be on the group's feed.`)
        assert.equal(await page.getByText(post.content).count(), 0)
    }

    /**
     * Assert that `postLocator` shows it's been removed by the group's
     * moderators, for `reason`, and nothing of what it said.
     *
     * @param {Locator} postLocator
     * @param {Post} post
     * @param {string} [reason]
     *
     * @returns {Promise<void>}
     */
    const assertRemoved = async function(postLocator, post, reason) {
        assert.equal(await postLib.getPostContent(postLocator).innerText(), groupModerationLib.removedPostText(reason))
        assert.equal(await postLocator.getByText(post.content).count(), 0, `Expected none of the post's text.`)
    }

    it('As a group moderator, I can approve and reject flagged posts.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const group = await createTestGroup([ user3 ])
        const firstPost = await createTestPost(user3, group, `User3's first post`)
        const secondPost = await createTestPost(user3, group, `User3's second post`)
        const flagger = await openAs('user7')
        const moderator = await openAs('user2')

        // User7 flags the first post.
        const flaggedLocator = await openPostInGroup(flagger.page, group, firstPost)
        await groupModerationLib.flagPostForGroup(flaggedLocator)

        // User2 rejects it, from the moderation queue, which lets it go...
        await groupModerationLib.openModerationQueue(moderator.page, group)
        assert.deepEqual(await groupModerationLib.getQueuedIds(moderator.page), [ firstPost.id ])
        const queuedLocator = postLib.getPostById(moderator.page, firstPost.id)
        const queuedStatusLocator = groupModerationLib.getPostModerationStatus(queuedLocator)
        await groupModerationLib.moderate(queuedStatusLocator, 'Reject')
        await groupModerationLib.openModerationQueue(moderator.page, group)
        assert.deepEqual(await groupModerationLib.getQueuedIds(moderator.page), [])

        // ...and it's gone from the group.
        await groupLib.openGroup(moderator.page, group)
        await assertNotOnFeed(moderator.page, firstPost)

        // User2 flags the second post, and approves it, from its menu.
        const postLocator = await openPostInGroup(moderator.page, group, secondPost)
        await groupModerationLib.flagPostForGroup(postLocator)
        const items = await groupModerationLib.getPostMenuItemNames(postLocator)
        assert.equal(items.includes('Moderate for Group'), true, `Expected to be offered to moderate it: ${JSON.stringify(items)}`)
        await groupModerationLib.openModerationDialogFromMenu(postLocator)
        await groupModerationLib.decideModeration(moderator.page, 'Approve')

        // It stays in the group, no longer waiting on its moderators...
        const approvedLocator = await openPostInGroup(moderator.page, group, secondPost)
        assert.equal(await postLib.getPostContent(approvedLocator).innerText(), secondPost.content)
        assert.equal(await groupModerationLib.getPostModerationStatus(approvedLocator).count(), 0, `Expected the post not to be waiting on moderators.`)

        // ...for User7 too, and its menu says it was approved.
        const flaggerLocator = await openPostInGroup(flagger.page, group, secondPost)
        assert.equal(await postLib.getPostContent(flaggerLocator).innerText(), secondPost.content)
        const flaggerItems = await groupModerationLib.getPostMenuItemNames(flaggerLocator)
        assert.equal(flaggerItems.includes('Approved'), true, `Expected the menu to say the post was approved: ${JSON.stringify(flaggerItems)}`)
    })

    it('As a plain member, I cannot moderate posts.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const group = await createTestGroup([ user3, user6 ])
        const post = await createTestPost(user6, group, `User6's post`)
        await flagForGroup(user7.session, user7.user.id, group.id, post.id)
        const { page } = await openAs('user3')

        // The group's menu offers User3 no moderation.
        await groupLib.openGroup(page, group)
        await groupLib.openMoreMenu(page)
        const moreTexts = await groupLib.getMoreMenuItems(page).allInnerTexts()
        const moreItems = moreTexts.map((item) => item.trim())
        assert.equal(moreItems.includes('Leave'), true, `Expected the member's "More" menu: ${JSON.stringify(moreItems)}`)
        assert.equal(moreItems.includes('Moderation'), false, `Expected no "Moderation": ${JSON.stringify(moreItems)}`)

        // User6's flagged post says it's flagged, but offers User3 nothing to
        // approve or reject it with.
        const postLocator = await openPermalink(page, group, post)
        const statusLocator = groupModerationLib.getPostModerationStatus(postLocator)
        assert.equal(await groupModerationLib.getModerationStatusText(statusLocator), 'flagged')
        assert.equal(await statusLocator.getAttribute('title'), 'Group Post Moderation')
        assert.equal(await postLocator.getByTitle('Moderate Post for Group').count(), 0, `Expected no link to moderate the post.`)
        const items = await groupModerationLib.getPostMenuItemNames(postLocator)
        assert.equal(items.includes('Flagged'), true, `Expected the menu to say the post is flagged: ${JSON.stringify(items)}`)
        assert.equal(items.includes('Moderate for Group'), false, `Expected no "Moderate for Group": ${JSON.stringify(items)}`)
    })

    it('As a group moderator, moderating a post lets me give a reason.', { tags: [ 'full-regression' ] }, async function() {
        const group = await createTestGroup([ user3 ])
        const post = await createTestPost(user3, group, `User3's post`)
        await flagForGroup(user7.session, user7.user.id, group.id, post.id)
        const reason = 'This breaks the group rules.'
        const moderator = await openAs('user2')
        const author = await openAs('user3')

        // The dialog asks User2 for a reason, which they give, and reject the
        // post.
        await groupModerationLib.openModerationQueue(moderator.page, group)
        const queuedLocator = postLib.getPostById(moderator.page, post.id)
        const statusLocator = groupModerationLib.getPostModerationStatus(queuedLocator)
        await groupModerationLib.openModerationDialog(statusLocator)
        const dialogLocator = groupModerationLib.getModerationDialog(moderator.page)
        const reasonLocator = groupModerationLib.getReasonField(dialogLocator)
        assert.equal(await reasonLocator.count(), 1, `Expected to be asked for a reason.`)
        assert.equal(await reasonLocator.inputValue(), '')
        await groupModerationLib.decideModeration(moderator.page, 'Reject', reason)

        // User3 is told of the decision...
        const notificationText = groupModerationLib.removedPostNotificationText(group, post.content)
        const notificationLocator = getNotifications(author.page, notificationText)
        await waitForNotification(author.page, notificationLocator)
        assert.equal(await notificationLocator.count(), 1, `Expected one notification of the removal.`)

        // ...and their post shows it was removed, and why.
        const postLocator = await openPermalink(author.page, group, post)
        await assertRemoved(postLocator, post, reason)
    })

    describe('Comments', function() {

        /**
         * Make a group with a post of User1's in it, and two comments of
         * User6's on it, both of them flagged, through the API, by User3.
         *
         * @returns {Promise<Object>} { group, post, firstComment,
         * secondComment }
         */
        const createFlaggedComments = async function() {
            const group = await createTestGroup([ user3, user6 ])
            const post = await createTestPost(user1, group, `User1's post`)

            const firstComment = await addComment(user6.session, post.id, postLib.uniqueText(`User6's first comment`))
            await flagForGroup(user3.session, user3.user.id, group.id, post.id, firstComment.id)

            const secondComment = await addComment(user6.session, post.id, postLib.uniqueText(`User6's second comment`))
            await flagForGroup(user3.session, user3.user.id, group.id, post.id, secondComment.id)

            return {
                group: group,
                post: post,
                firstComment: firstComment,
                secondComment: secondComment
            }
        }

        it('As a group moderator, I can approve a flagged comment, and it stays.', { tags: [ 'full-regression' ] }, async function() {
            const { group, post, firstComment, secondComment } = await createFlaggedComments()
            const moderator = await openAs('user2')
            const reader = await openAs('user3')

            // User2 approves the first comment, from the moderation queue: it's
            // no longer waiting for a decision.
            await groupModerationLib.openModerationQueue(moderator.page, group)
            assert.deepEqual(await groupModerationLib.getQueuedIds(moderator.page), [ firstComment.id, secondComment.id ])
            const cardLocator = groupModerationLib.getQueuedCommentCard(moderator.page, firstComment.id)
            const commentLocator = commentLib.getCommentById(cardLocator, firstComment.id)
            const statusLocator = groupModerationLib.getCommentModerationStatus(commentLocator)
            await groupModerationLib.moderate(statusLocator, 'Approve')
            await groupModerationLib.openModerationQueue(moderator.page, group)
            assert.deepEqual(await groupModerationLib.getQueuedIds(moderator.page), [ secondComment.id ])

            // User3 still sees it on the post, as User6 wrote it.
            const postLocator = await openPermalink(reader.page, group, post)
            const approvedLocator = commentLib.getCommentById(postLocator, firstComment.id)
            assert.equal(await commentLib.getCommentContent(approvedLocator).innerText(), firstComment.content)
            assert.equal(await groupModerationLib.getCommentModerationStatus(approvedLocator).count(), 0, `Expected the comment not to be waiting on moderators.`)
        })

        it(`As a group moderator, rejecting a flagged comment hides it and tells its author.`, { tags: [ 'full-regression' ] }, async function() {
            const { group, post, firstComment, secondComment } = await createFlaggedComments()
            const reason = 'This comment breaks the group rules.'
            const moderator = await openAs('user2')
            const reader = await openAs('user3')
            const author = await openAs('user6')

            // User2 rejects the second comment, with a reason, from the
            // moderation queue.
            await groupModerationLib.openModerationQueue(moderator.page, group)
            const cardLocator = groupModerationLib.getQueuedCommentCard(moderator.page, secondComment.id)
            const commentLocator = commentLib.getCommentById(cardLocator, secondComment.id)
            const statusLocator = groupModerationLib.getCommentModerationStatus(commentLocator)
            await groupModerationLib.moderate(statusLocator, 'Reject', reason)
            await groupModerationLib.openModerationQueue(moderator.page, group)
            assert.deepEqual(await groupModerationLib.getQueuedIds(moderator.page), [ firstComment.id ])

            // User3 sees it was removed, and why, and not what it said. The
            // first comment is as User6 wrote it.
            const postLocator = await openPermalink(reader.page, group, post)
            const removedLocator = commentLib.getCommentById(postLocator, secondComment.id)
            assert.equal(await commentLib.getCommentContent(removedLocator).innerText(), groupModerationLib.removedCommentText(reason))
            assert.equal(await reader.page.getByText(secondComment.content).count(), 0, `Expected none of the comment's text.`)
            const keptLocator = commentLib.getCommentById(postLocator, firstComment.id)
            assert.equal(await commentLib.getCommentContent(keptLocator).innerText(), firstComment.content)

            // User6 is told their comment was removed.
            const notificationText = groupModerationLib.removedCommentNotificationText(group, secondComment.content)
            const notificationLocator = getNotifications(author.page, notificationText)
            await waitForNotification(author.page, notificationLocator)
            assert.equal(await notificationLocator.count(), 1, `Expected one notification of the removal.`)
        })
    })

    describe('Notifications', function() {

        it(`As the author, I'm notified when a group moderator rejects my flagged post.`, { tags: [ 'full-regression' ] }, async function() {
            const group = await createTestGroup([ user3 ])
            const post = await createTestPost(user3, group, `User3's post`)
            await flagForGroup(user7.session, user7.user.id, group.id, post.id)
            const reason = 'Not what this group is for.'
            const moderator = await openAs('user2')
            const author = await openAs('user3')

            // User2 rejects it, with a reason, from the post itself.
            const moderatorLocator = await openPermalink(moderator.page, group, post)
            const statusLocator = groupModerationLib.getPostModerationStatus(moderatorLocator)
            await groupModerationLib.moderate(statusLocator, 'Reject', reason)
            await assertRemoved(moderatorLocator, post, reason)

            // User3 is told, and the notification opens the post, which shows
            // it was removed, and why.
            const notificationText = groupModerationLib.removedPostNotificationText(group, post.content)
            const notificationLocator = getNotifications(author.page, notificationText)
            await waitForNotification(author.page, notificationLocator)
            assert.equal(await notificationLocator.count(), 1, `Expected one notification of the removal.`)
            await notificationLocator.click()
            await author.page.waitForURL((url) => url.pathname === `/group/${group.slug}/${post.id}`)
            await postLib.waitForPermalinkPage(author.page)
            const authorLocator = postLib.getPostById(author.page, post.id)
            await assertRemoved(authorLocator, post, reason)
        })
    })
})
