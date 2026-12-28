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
 * Create GroupModeration: documentation/testing/test-cases/GroupModeration/create/
 *
 * Every case but the permission matrix: flagging posts and comments for a
 * group's moderators, from their menus, what a flagged post shows, and who's
 * told. Each test flags posts in a group of its own, made through the API
 * with User1 as its admin and User2 as its moderator.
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

const { startBrowser, stopBrowser, openAs, cleanUp } = require('../../lib/browser')
const { checkSuite } = require('../../lib/suites')
const { openPage, getNotifications, openNotifications, waitForNotification } = require('../../lib/app')
const groupLib = require('../../lib/groups')
const groupModerationLib = require('../../lib/groupModerations')
const postLib = require('../../lib/posts')
const commentLib = require('../../lib/comments')

describe('Create GroupModeration', function() {

    // API sessions, for setting up and cleaning up.
    let user1 = null
    let user2 = null
    let user3 = null
    let user6 = null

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
     * Make a group of User1's, through the API, with User2 as its moderator
     * and `members` as its plain members.
     *
     * @param {string} label What the case calls it: 'Public Group', ...
     * @param {string} type 'open', 'private' or 'hidden'.
     * @param {Object[]} members Its plain members, as loginAs() returns
     * them.
     *
     * @returns {Promise<Group>}
     */
    const createTestGroup = async function(label, type, members) {
        const title = `${label} ${groupLib.uniqueTag()}`
        const group = await createGroup(user1.session, {
            type: type,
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
     * @param {Object} author As loginAs() returns them: a member of the
     * group, or anyone, in a Public Group.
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
     * Open `group`'s feed and get `post` on it.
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

    it(`As a user, I can flag a post for the group's moderators.`, { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const group = await createTestGroup('Public Group', 'open', [ user3 ])
        const post = await createTestPost(user3, group, `A post of User3's`)
        const flagger = await openAs('user7')
        const moderator = await openAs('user2')

        // User7 is asked to confirm, and once they do, the post says it's
        // flagged, and offers no more flagging.
        const postLocator = await openPostInGroup(flagger.page, group, post)
        assert.equal(await groupModerationLib.getPostModerationStatus(postLocator).count(), 0, `Expected the post not to start flagged.`)
        await groupModerationLib.startFlaggingPost(postLocator)
        assert.equal(await groupModerationLib.getFlagForGroupDialog(flagger.page, 'post').count(), 1, `Expected to be asked to confirm the flag.`)
        await groupModerationLib.confirmFlag(flagger.page, 'post')

        const statusLocator = groupModerationLib.getPostModerationStatus(postLocator)
        await statusLocator.waitFor()
        assert.equal(await groupModerationLib.getModerationStatusText(statusLocator), 'flagged')
        assert.equal(await statusLocator.getAttribute('title'), 'Group Post Moderation')
        const items = await groupModerationLib.getPostMenuItemNames(postLocator)
        assert.equal(items.includes('Flagged'), true, `Expected the menu to say the post is flagged: ${JSON.stringify(items)}`)
        assert.equal(items.includes('Flag for Group Moderators'), false, `Expected no more flagging: ${JSON.stringify(items)}`)

        // User2 finds it in the group's moderation queue, flagged, and theirs
        // to moderate.
        await groupModerationLib.openModerationQueue(moderator.page, group)
        assert.equal(await groupModerationLib.getQueueCount(moderator.page).innerText(), 'Showing 1 to 1 of 1 Requests for Moderation')
        assert.deepEqual(await groupModerationLib.getQueuedIds(moderator.page), [ post.id ])
        const queuedLocator = postLib.getPostById(moderator.page, post.id)
        assert.equal(await postLib.getPostContent(queuedLocator).innerText(), post.content)
        const queuedStatusLocator = groupModerationLib.getPostModerationStatus(queuedLocator)
        assert.equal(await groupModerationLib.getModerationStatusText(queuedStatusLocator), 'flagged')
        assert.equal(await queuedStatusLocator.getAttribute('title'), 'Moderate Post for Group')
    })

    it('As a user, I cannot flag a post I cannot see.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const group = await createTestGroup('Private Group', 'private', [ user3 ])
        const post = await createTestPost(user3, group, `A post of User3's`)
        const { page } = await openAs('user7')

        // The group's feed says its content is private, and shows no posts,
        // so there's nothing to flag.
        await groupLib.openGroup(page, group)
        await groupLib.getPrivateContentMessage(page).waitFor()
        assert.deepEqual(await postLib.getPostIds(page), [])
        assert.equal(await page.getByText(post.content).count(), 0)
        assert.equal(await page.getByRole('button', { name: 'More options' }).count(), 0, `Expected no post menus to flag from.`)
    })

    it('As a user, flagging a post asks me to confirm.', { tags: [ 'full-regression' ] }, async function() {
        const group = await createTestGroup('Public Group', 'open', [ user3 ])
        const post = await createTestPost(user3, group, `A post of User3's`)
        const flagger = await openAs('user7')
        const moderator = await openAs('user2')

        // User7 is asked, and says no.
        const postLocator = await openPostInGroup(flagger.page, group, post)
        await groupModerationLib.startFlaggingPost(postLocator)
        const dialogLocator = groupModerationLib.getFlagForGroupDialog(flagger.page, 'post')
        assert.equal((await dialogLocator.innerText()).includes(`Does this post violate this Group's rules?`), true,
            `Expected to be asked whether the post breaks the group's rules: "${await dialogLocator.innerText()}"`)
        await dialogLocator.getByRole('button', { name: 'Cancel', exact: true }).click()
        await dialogLocator.waitFor({ state: 'detached' })

        // No flag: the post doesn't say it's flagged, even fresh from the
        // server, and still offers to flag it...
        assert.equal(await groupModerationLib.getPostModerationStatus(postLocator).count(), 0, `Expected the post not to be flagged.`)
        const freshLocator = await openPostInGroup(flagger.page, group, post)
        assert.equal(await groupModerationLib.getPostModerationStatus(freshLocator).count(), 0, `Expected the post not to be flagged.`)
        const items = await groupModerationLib.getPostMenuItemNames(freshLocator)
        assert.equal(items.includes('Flag for Group Moderators'), true, `Expected to still be offered the flag: ${JSON.stringify(items)}`)

        // ...and the moderation queue is empty.
        await groupModerationLib.openModerationQueue(moderator.page, group)
        assert.equal(await groupModerationLib.getQueueCount(moderator.page).innerText(), 'Showing 0 posts')
        assert.deepEqual(await groupModerationLib.getQueuedIds(moderator.page), [])
    })

    it('As a user, I cannot flag the same post twice.', { tags: [ 'full-regression' ] }, async function() {
        const group = await createTestGroup('Public Group', 'open', [ user3 ])
        const post = await createTestPost(user3, group, `A post of User3's`)
        const { page } = await openAs('user7')

        const postLocator = await openPostInGroup(page, group, post)
        await groupModerationLib.flagPostForGroup(postLocator)

        // Fresh from the server, the post's menu says it's flagged, with no
        // flag to choose.
        const freshLocator = await openPostInGroup(page, group, post)
        const items = await groupModerationLib.getPostMenuItemNames(freshLocator)
        assert.equal(items.includes('Flagged'), true, `Expected the menu to say the post is flagged: ${JSON.stringify(items)}`)
        assert.equal(items.includes('Flag for Group Moderators'), false, `Expected no second flag: ${JSON.stringify(items)}`)
    })

    describe('Comments', function() {

        it(`As a member, I can flag a comment for the group's moderators.`, { tags: [ 'full-regression' ] }, async function() {
            const group = await createTestGroup('Public Group', 'open', [ user3, user6 ])
            const post = await createTestPost(user1, group, `A post of User1's`)
            const comment = await addComment(user6.session, post.id, postLib.uniqueText(`User6's comment`))
            const moderator = await openAs('user2')
            const { page } = await openAs('user3')

            // User3 is asked to confirm, and once they do, the comment says
            // it's flagged, and offers no more flagging.
            const postLocator = await openPermalink(page, group, post)
            const commentLocator = commentLib.getCommentById(postLocator, comment.id)
            assert.equal(await commentLib.getCommentContent(commentLocator).innerText(), comment.content)
            await groupModerationLib.startFlaggingComment(commentLocator)
            const dialogLocator = groupModerationLib.getFlagForGroupDialog(page, 'comment')
            assert.equal((await dialogLocator.innerText()).includes(`Does this comment violate this Group's rules?`), true,
                `Expected to be asked whether the comment breaks the group's rules: "${await dialogLocator.innerText()}"`)
            await groupModerationLib.confirmFlag(page, 'comment')

            const statusLocator = groupModerationLib.getCommentModerationStatus(commentLocator)
            await statusLocator.waitFor()
            assert.equal(await groupModerationLib.getModerationStatusText(statusLocator), 'flagged')
            const items = await groupModerationLib.getCommentMenuItemNames(commentLocator)
            assert.equal(items.includes('Flagged'), true, `Expected the menu to say the comment is flagged: ${JSON.stringify(items)}`)
            assert.equal(items.includes('Flag for Group Moderators'), false, `Expected no more flagging: ${JSON.stringify(items)}`)

            // Fresh from the server, it still is.
            const freshPostLocator = await openPermalink(page, group, post)
            const freshLocator = commentLib.getCommentById(freshPostLocator, comment.id)
            const freshStatusLocator = groupModerationLib.getCommentModerationStatus(freshLocator)
            assert.equal(await groupModerationLib.getModerationStatusText(freshStatusLocator), 'flagged')
            const freshItems = await groupModerationLib.getCommentMenuItemNames(freshLocator)
            assert.equal(freshItems.includes('Flag for Group Moderators'), false, `Expected no second flag: ${JSON.stringify(freshItems)}`)

            // It's in the group's moderation queue.
            await groupModerationLib.openModerationQueue(moderator.page, group)
            assert.deepEqual(await groupModerationLib.getQueuedIds(moderator.page), [ comment.id ])
        })
    })

    describe('Notifications', function() {

        it(`As a group moderator, I'm notified when a post or a comment in my group is flagged.`, { tags: [ 'full-regression' ] }, async function() {
            const group = await createTestGroup('Public Group', 'open', [ user3, user6 ])
            const post = await createTestPost(user1, group, `A post of User1's`)
            const comment = await addComment(user6.session, post.id, postLib.uniqueText(`User6's comment`))
            const flagger = await openAs('user3')
            const admin = await openAs('user1')
            const moderator = await openAs('user2')
            const commenter = await openAs('user6')

            const postNotification = groupModerationLib.flaggedPostNotificationText(group)
            const commentNotification = groupModerationLib.flaggedCommentNotificationText(group)

            // User3 flags the post: User1 and User2 are told it's awaiting
            // moderation.
            const flaggedLocator = await openPostInGroup(flagger.page, group, post)
            await groupModerationLib.flagPostForGroup(flaggedLocator)
            for (const recipient of [ admin, moderator ]) {
                const notificationLocator = getNotifications(recipient.page, postNotification)
                await waitForNotification(recipient.page, notificationLocator)
                assert.equal(await notificationLocator.count(), 1, `Expected one notification of the flagged post.`)
            }

            // The notification opens the post, for User2 to moderate.
            await getNotifications(moderator.page, postNotification).click()
            await moderator.page.waitForURL((url) => url.pathname === `/group/${group.slug}/${post.id}`)
            await postLib.waitForPermalinkPage(moderator.page)
            const postLocator = postLib.getPostById(moderator.page, post.id)
            assert.equal(await postLib.getPostContent(postLocator).innerText(), post.content)
            const statusLocator = groupModerationLib.getPostModerationStatus(postLocator)
            assert.equal(await groupModerationLib.getModerationStatusText(statusLocator), 'flagged')
            assert.equal(await statusLocator.getAttribute('title'), 'Moderate Post for Group')

            // User3 flags User6's comment: User1 and User2 are told.
            const flaggerPostLocator = await openPermalink(flagger.page, group, post)
            const flaggedCommentLocator = commentLib.getCommentById(flaggerPostLocator, comment.id)
            await groupModerationLib.flagCommentForGroup(flaggedCommentLocator)
            for (const recipient of [ admin, moderator ]) {
                const notificationLocator = getNotifications(recipient.page, commentNotification)
                await waitForNotification(recipient.page, notificationLocator)
                assert.equal(await notificationLocator.count(), 1, `Expected one notification of the flagged comment.`)
            }

            // User6, who isn't a moderator, isn't told of either.
            await openNotifications(commenter.page)
            assert.equal(await getNotifications(commenter.page, postNotification).count(), 0, `Expected User6 not to be told of the flagged post.`)
            assert.equal(await getNotifications(commenter.page, commentNotification).count(), 0, `Expected User6 not to be told of the flagged comment.`)
        })
    })
})
