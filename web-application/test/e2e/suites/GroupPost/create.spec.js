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
 * Create GroupPost: documentation/testing/test-cases/GroupPost/create/
 *
 * Every case but the permission matrix: who the group's page offers the post
 * form to, posts held for the group's moderators' approval, and who a mention
 * in a group post notifies. What goes in a post (images, links, drafts) is in
 * ../Post/create.spec.js. Each test posts in a group of its own, made through
 * the API with User1 as its admin and User2 as its moderator.
 *
 * Two cases cover bugs that haven't been fixed: nothing explains to a post's
 * author that it's waiting for approval, and a post waiting for approval can
 * be read by its link. Their tests are to-dos (the `todo` option), which run
 * and report how they went without failing the run, until the bugs are fixed
 * and the option can come off.
 *
 * Each test is tagged with every suite it's in (see ../../lib/suites.js):
 * all of them 'full-regression', and the Smoke Test's cases 'smoke-test'
 * too.
 ******************************************************************************/

const { describe, it, before, after, afterEach } = require('node:test')
const assert = require('node:assert/strict')

const { loginAs, logout } = require('../../../lib/authentication')
const {
    createGroup,
    deleteGroup,
    addConfirmedMember,
    setGroupMemberRole
} = require('../../../lib/groups')
const { createPost, createGroupPost, deletePost } = require('../../../lib/posts')
const { makeFriends, clearRelationship } = require('../../../lib/relationships')

const { startBrowser, stopBrowser, openAs, cleanUp } = require('../../lib/browser')
const { checkSuite } = require('../../lib/suites')
const {
    openPage,
    getErrorDialog,
    getNotifications,
    openNotifications,
    waitForNotification
} = require('../../lib/app')
const groupLib = require('../../lib/groups')
const groupModerationLib = require('../../lib/groupModerations')
const postLib = require('../../lib/posts')

describe('Create GroupPost', function() {

    // API sessions, for setting up and cleaning up.
    let user1 = null
    let user2 = null
    let user3 = null
    let user7 = null
    let user8 = null

    // The groups the tests make, to delete when the file is done. Deleting a
    // group deletes its posts, members and moderation.
    const groups = []

    before(async function() {
        await startBrowser()

        user1 = await loginAs('user1')
        user2 = await loginAs('user2')
        user3 = await loginAs('user3')
        user7 = await loginAs('user7')
        user8 = await loginAs('user8')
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
        for (const user of [ user1, user2, user3, user7, user8 ]) {
            if ( user ) await logout(user.session)
        }
    })

    /**
     * Make a group of User1's, through the API, with User2 as its moderator
     * and `members` as its plain members.
     *
     * @param {Object} options
     * @param {string} options.type 'open' or 'private'.
     * @param {string} options.postPermissions Who may post in it: 'anyone',
     * 'members', 'approval' (members, once a moderator approves the post) or
     * 'restricted'.
     * @param {Object[]} options.members Its plain members, as loginAs()
     * returns them.
     *
     * @returns {Promise<Group>}
     */
    const createTestGroup = async function({ type, postPermissions, members }) {
        const label = type === 'open' ? 'Public Group' : 'Private Group'
        const title = `${label} ${groupLib.uniqueTag()}`
        const group = await createGroup(user1.session, {
            type: type,
            postPermissions: postPermissions,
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
     * Open `group`'s feed, and wait for its posts to load.
     *
     * @param {Page} page
     * @param {Group} group
     *
     * @returns {Promise<void>}
     */
    const openFeed = async function(page, group) {
        await groupLib.openGroup(page, group)
        await postLib.waitForPostList(page)
    }

    /**
     * Post `text` in `group`, from its page, and wait for the group's feed to
     * load again after.
     *
     * @param {Page} page A window of someone who may post in the group.
     * @param {Group} group
     * @param {string} text
     *
     * @returns {Promise<void>}
     */
    const submitInGroup = async function(page, group, text) {
        await groupLib.openGroup(page, group)
        await groupLib.openGroupPostForm(page, group)
        await groupLib.getGroupPostFormTextbox(page, group).fill(text)
        await postLib.submitPost(page, `/group/${group.slug}`)
        await postLib.waitForPostList(page)
    }

    /**
     * Post `text` in `group`, from its page, and get the post, as the group's
     * feed shows it to its author.
     *
     * @param {Page} page A window of someone who may post in the group.
     * @param {Group} group
     * @param {string} text
     *
     * @returns {Promise<Locator>}
     */
    const postInGroup = async function(page, group, text) {
        await submitInGroup(page, group, text)
        const postLocator = postLib.getPostByText(page, text)
        assert.equal(await postLocator.count(), 1, `Expected the post on ${group.title}'s feed for its author.`)
        return postLocator
    }

    /**
     * Open `post`'s permalink, in `group`, and get the post.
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
     * Set who may post in `group`, as its admin, from its Settings tab.
     *
     * @param {Page} page A window of the group's admin.
     * @param {Group} group
     * @param {string} permissions 'Anyone', 'Members', 'Require Approval' or
     * 'Restricted'.
     *
     * @returns {Promise<void>}
     */
    const setPostingPermissions = async function(page, group, permissions) {
        await groupLib.openGroup(page, group)
        await groupLib.chooseMoreAction(page, 'Settings')
        await page.waitForURL((url) => url.pathname === `/group/${group.slug}/settings`)
        await groupLib.getTitleField(page).waitFor()
        await groupLib.changePostingPermissions(page, permissions)
    }

    /**
     * Assert that `group`'s page offers no way to post in it: neither the
     * link to the post form at the top of its feed, nor the "Create" button
     * in its menu. The form's own address says why.
     *
     * @param {Page} page
     * @param {Group} group
     *
     * @returns {Promise<void>}
     */
    const assertPostingNotOffered = async function(page, group) {
        await openFeed(page, group)
        assert.equal(await postLib.getCreatePostLink(page).count(), 0, `Expected no link to the post form on the feed.`)
        assert.equal(await groupLib.getCreateButton(page).count(), 0, `Expected no "Create" button in the group's menu.`)

        await groupLib.openGroupPostFormByAddress(page, group)
        assert.equal(await groupLib.getPostingRefusal(page, group).count(), 1, `Expected the form to say they can't post in the group.`)
        assert.equal(await groupLib.getGroupPostFormTextbox(page, group).count(), 0, `Expected no post form.`)
    }

    /**
     * Assert that posting what's in the post form, open on `page`, is refused
     * by the server, and that the app says so.
     *
     * @param {Page} page A window with the post form open, and filled in.
     *
     * @returns {Promise<void>}
     */
    const assertPostRefused = async function(page) {
        await page.getByRole('button', { name: 'Post', exact: true }).click()
        const errorLocator = getErrorDialog(page, 'Attempt to post')
        await errorLocator.waitFor()
        const message = await errorLocator.innerText()
        assert.equal(message.includes('You are not authorized to create that post.'), true,
            `Expected to be told they can't post: "${message}"`)
    }

    it('As a member, I can post into a group and the post appears to other members.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const group = await createTestGroup({ type: 'open', postPermissions: 'anyone', members: [ user3 ] })
        const text = postLib.uniqueText(`User3's post`)
        const author = await openAs('user3')
        const reader = await openAs('user7')

        // User3 posts: it's on the group's feed, as in the group.
        const postLocator = await postInGroup(author.page, group, text)
        assert.equal(await postLib.getPostContent(postLocator).innerText(), text)
        assert.equal(await postLib.getPostGroupLink(postLocator).innerText(), group.title)
        assert.equal(await groupModerationLib.getPostModerationStatus(postLocator).count(), 0, `Expected the post not to be held.`)
        const id = await postLocator.getAttribute('id')

        // User7, who isn't a member, sees it there too.
        await openFeed(reader.page, group)
        const readerLocator = postLib.getPostById(reader.page, id)
        assert.equal(await readerLocator.count(), 1, `Expected User3's post on the group's feed for User7.`)
        assert.equal(await postLib.getPostContent(readerLocator).innerText(), text)
    })

    it('As a group admin, Posting Permissions control who may post.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const group = await createTestGroup({ type: 'open', postPermissions: 'anyone', members: [ user3 ] })
        const nonMembersText = postLib.uniqueText(`User7's post`)
        const membersText = postLib.uniqueText(`User3's post`)
        const moderatorsText = postLib.uniqueText(`User2's post`)
        const admin = await openAs('user1')
        const nonMember = await openAs('user7')
        const member = await openAs('user3')
        const moderator = await openAs('user2')

        // User7 starts a post while anyone may, and User1 sets the group to
        // 'Members' before they post it: it's refused. From then on, User7
        // isn't offered the form at all.
        await groupLib.openGroup(nonMember.page, group)
        await groupLib.openGroupPostForm(nonMember.page, group)
        await groupLib.getGroupPostFormTextbox(nonMember.page, group).fill(nonMembersText)
        await setPostingPermissions(admin.page, group, 'Members')
        await assertPostRefused(nonMember.page)
        await assertPostingNotOffered(nonMember.page, group)

        // User3, a plain member, starts one while members may, and User1 sets
        // the group to 'Restricted': the same goes for them.
        await groupLib.openGroup(member.page, group)
        await groupLib.openGroupPostForm(member.page, group)
        await groupLib.getGroupPostFormTextbox(member.page, group).fill(membersText)
        await setPostingPermissions(admin.page, group, 'Restricted')
        await assertPostRefused(member.page)
        await assertPostingNotOffered(member.page, group)

        // User2, a moderator, still may post, and theirs is the only post in
        // the group.
        const postLocator = await postInGroup(moderator.page, group, moderatorsText)
        assert.equal(await postLib.getPostContent(postLocator).innerText(), moderatorsText)
        const id = await postLocator.getAttribute('id')
        await openFeed(moderator.page, group)
        assert.deepEqual(await postLib.getPostIds(moderator.page), [ id ])
    })

    it(`As a member of a group set to 'Requires Approval', my post is held pending.`, { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const group = await createTestGroup({ type: 'open', postPermissions: 'anyone', members: [ user3 ] })
        const text = postLib.uniqueText(`User3's post`)
        const admin = await openAs('user1')
        const author = await openAs('user3')
        const moderator = await openAs('user2')
        const reader = await openAs('user7')

        await setPostingPermissions(admin.page, group, 'Require Approval')

        // User3 posts: they see the post, marked pending, and User7 doesn't.
        const postLocator = await postInGroup(author.page, group, text)
        const statusLocator = groupModerationLib.getPostModerationStatus(postLocator)
        assert.equal(await statusLocator.count(), 1, `Expected the post to say it's held.`)
        assert.equal(await groupModerationLib.getModerationStatusText(statusLocator), 'pending')
        const id = await postLocator.getAttribute('id')

        await openFeed(reader.page, group)
        assert.equal(await postLib.getPostById(reader.page, id).count(), 0, `Expected the held post not to be published.`)
        assert.equal(await reader.page.getByText(text).count(), 0)

        // User2 finds it with the posts waiting for them, and approves it.
        await groupModerationLib.openModerationQueue(moderator.page, group)
        assert.deepEqual(await groupModerationLib.getQueuedIds(moderator.page), [ id ])
        const queuedLocator = postLib.getPostById(moderator.page, id)
        const queuedStatusLocator = groupModerationLib.getPostModerationStatus(queuedLocator)
        await groupModerationLib.moderate(queuedStatusLocator, 'Approve')

        // It's published: User7 sees it, and it's no longer pending for User3.
        await openFeed(reader.page, group)
        const readerLocator = postLib.getPostById(reader.page, id)
        assert.equal(await readerLocator.count(), 1, `Expected the approved post on the group's feed for User7.`)
        assert.equal(await postLib.getPostContent(readerLocator).innerText(), text)

        await openFeed(author.page, group)
        const publishedLocator = postLib.getPostById(author.page, id)
        assert.equal(await publishedLocator.count(), 1, `Expected the approved post on the group's feed for User3.`)
        assert.equal(await groupModerationLib.getPostModerationStatus(publishedLocator).count(), 0, `Expected the post no longer to be pending.`)
    })

    it('As a user, the group post form reflects my posting permission.', { tags: [ 'full-regression' ] }, async function() {
        const group = await createTestGroup({ type: 'open', postPermissions: 'members', members: [ user3 ] })
        const nonMember = await openAs('user7')
        const member = await openAs('user3')

        // User7 can read the group, but isn't offered the form.
        await assertPostingNotOffered(nonMember.page, group)

        // User3 is, on the feed and in the group's menu, and it opens to post
        // in the group.
        await openFeed(member.page, group)
        assert.equal(await groupLib.getCreateButton(member.page).count(), 1, `Expected the "Create" button in the group's menu.`)
        const createPostLocator = postLib.getCreatePostLink(member.page)
        assert.equal(await createPostLocator.count(), 1, `Expected the link to the post form on the feed.`)
        assert.equal(await createPostLocator.innerText(), `Write a new post to ${group.title}...`)
        await createPostLocator.click()
        await groupLib.getGroupPostFormTextbox(member.page, group).waitFor()
        const url = new URL(member.page.url())
        assert.equal(url.pathname, '/create')
        assert.equal(url.searchParams.get('groupId'), group.id)
    })

    it(`As a member of a group set to 'Requires Approval', I am told my post is pending.`, {
        tags: [ 'full-regression' ],
        todo: `Nothing explains that the post is awaiting approval: it's only marked "pending".`
    }, async function() {
        const group = await createTestGroup({ type: 'open', postPermissions: 'approval', members: [ user3 ] })
        const { page } = await openAs('user3')

        // User3 sees their post, marked pending.
        const postLocator = await postInGroup(page, group, postLib.uniqueText(`User3's post`))
        const statusLocator = groupModerationLib.getPostModerationStatus(postLocator)
        assert.equal(await statusLocator.count(), 1, `Expected the post to say it's held.`)
        assert.equal(await groupModerationLib.getModerationStatusText(statusLocator), 'pending')

        // A message explains that it's awaiting approval. There isn't one
        // yet, so this takes any line of the page that mentions approval,
        // but the one the group's profile always shows.
        const pageText = await page.locator('body').innerText()
        const lines = pageText.split('\n').map((line) => line.trim())
        const explanations = lines.filter((line) => /approv/i.test(line) && line !== 'Posts Require Approval')
        assert.notDeepEqual(explanations, [], `Expected a message explaining that the post is awaiting approval.`)
    })

    describe('Posts that need approval', function() {

        it(`As a group moderator, I'm notified of a post awaiting approval.`, { tags: [ 'full-regression' ] }, async function() {
            const group = await createTestGroup({ type: 'open', postPermissions: 'approval', members: [ user3 ] })
            const text = postLib.uniqueText(`User3's post`)
            const author = await openAs('user3')
            const moderator = await openAs('user2')

            const authorLocator = await postInGroup(author.page, group, text)
            const id = await authorLocator.getAttribute('id')

            // User2 is notified.
            const notificationText = groupModerationLib.flaggedPostNotificationText(group)
            const notificationLocator = getNotifications(moderator.page, notificationText)
            await waitForNotification(moderator.page, notificationLocator)
            assert.equal(await notificationLocator.count(), 1, `Expected one notification of the post awaiting approval.`)

            // The notification opens the post, for them to moderate.
            await notificationLocator.click()
            await moderator.page.waitForURL((url) => url.pathname === `/group/${group.slug}/${id}`)
            await postLib.waitForPermalinkPage(moderator.page)
            const postLocator = postLib.getPostById(moderator.page, id)
            assert.equal(await postLib.getPostContent(postLocator).innerText(), text)
            const statusLocator = groupModerationLib.getPostModerationStatus(postLocator)
            assert.equal(await groupModerationLib.getModerationStatusText(statusLocator), 'pending')
            await groupModerationLib.openModerationDialog(statusLocator)
            const dialogLocator = groupModerationLib.getModerationDialog(moderator.page)
            assert.equal(await dialogLocator.getByRole('button', { name: 'Approve', exact: true }).count(), 1, `Expected to be able to approve the post.`)
            assert.equal(await dialogLocator.getByRole('button', { name: 'Reject', exact: true }).count(), 1, `Expected to be able to reject the post.`)
        })

        it(`As a member, my pending post can't be seen by other members, even by its link.`, {
            tags: [ 'full-regression' ],
            todo: 'Anyone who can see the group can read a post awaiting approval by its link.'
        }, async function() {
            const group = await createTestGroup({ type: 'open', postPermissions: 'approval', members: [ user3, user8 ] })
            const text = postLib.uniqueText(`User3's post`)
            const author = await openAs('user3')
            const reader = await openAs('user8')

            const postLocator = await postInGroup(author.page, group, text)
            const id = await postLocator.getAttribute('id')
            const permalink = await postLib.getPermalink(postLocator)

            // It isn't on the group's feed for User8...
            await openFeed(reader.page, group)
            assert.equal(await postLib.getPostById(reader.page, id).count(), 0, `Expected the pending post not to be on the feed.`)
            assert.equal(await reader.page.getByText(text).count(), 0)

            // ...and its link doesn't show it either.
            await openPage(reader.page, permalink)
            await postLib.waitForPermalinkPage(reader.page)
            assert.equal(await reader.page.getByText(text).count(), 0, `Expected the pending post's link not to show it.`)
        })

        it(`As the author, I'm notified when my pending post is approved, and it's published.`, { tags: [ 'full-regression' ] }, async function() {
            const group = await createTestGroup({ type: 'open', postPermissions: 'approval', members: [ user3, user8 ] })
            const post = await createTestPost(user3, group, `User3's post`)
            const moderator = await openAs('user2')
            const author = await openAs('user3')
            const reader = await openAs('user8')

            // User8 doesn't see it until User2 approves it.
            await openFeed(reader.page, group)
            assert.deepEqual(await postLib.getPostIds(reader.page), [])

            const moderatorLocator = await openPermalink(moderator.page, group, post)
            const statusLocator = groupModerationLib.getPostModerationStatus(moderatorLocator)
            await groupModerationLib.moderate(statusLocator, 'Approve')

            // User3 is notified, and the notification opens the post.
            const notificationText = groupModerationLib.approvedPostNotificationText(group)
            const notificationLocator = getNotifications(author.page, notificationText)
            await waitForNotification(author.page, notificationLocator)
            assert.equal(await notificationLocator.count(), 1, `Expected one notification of the approval.`)
            await notificationLocator.click()
            await author.page.waitForURL((url) => url.pathname === `/group/${group.slug}/${post.id}`)
            await postLib.waitForPermalinkPage(author.page)
            const authorLocator = postLib.getPostById(author.page, post.id)
            assert.equal(await postLib.getPostContent(authorLocator).innerText(), post.content)
            assert.equal(await groupModerationLib.getPostModerationStatus(authorLocator).count(), 0, `Expected the post no longer to be pending.`)

            // User8 sees it now.
            await openFeed(reader.page, group)
            const readerLocator = postLib.getPostById(reader.page, post.id)
            assert.equal(await readerLocator.count(), 1, `Expected the approved post on the group's feed.`)
            assert.equal(await postLib.getPostContent(readerLocator).innerText(), post.content)
        })

        it(`As the author, I'm notified when my pending post is rejected, and it stays hidden.`, { tags: [ 'full-regression' ] }, async function() {
            const group = await createTestGroup({ type: 'open', postPermissions: 'approval', members: [ user3, user8 ] })
            const post = await createTestPost(user3, group, `User3's post`)
            const reason = 'Not what this group is for.'
            const moderator = await openAs('user2')
            const author = await openAs('user3')
            const reader = await openAs('user8')

            // User2 rejects it, with a reason.
            const moderatorLocator = await openPermalink(moderator.page, group, post)
            const statusLocator = groupModerationLib.getPostModerationStatus(moderatorLocator)
            await groupModerationLib.moderate(statusLocator, 'Reject', reason)

            // User3 is notified, and the notification opens the post, which
            // shows it was removed, and why.
            const notificationText = groupModerationLib.removedPostNotificationText(group, post.content)
            const notificationLocator = getNotifications(author.page, notificationText)
            await waitForNotification(author.page, notificationLocator)
            assert.equal(await notificationLocator.count(), 1, `Expected one notification of the rejection.`)
            await notificationLocator.click()
            await author.page.waitForURL((url) => url.pathname === `/group/${group.slug}/${post.id}`)
            await postLib.waitForPermalinkPage(author.page)
            const authorLocator = postLib.getPostById(author.page, post.id)
            assert.equal(await postLib.getPostContent(authorLocator).innerText(), groupModerationLib.removedPostText(reason))
            assert.equal(await authorLocator.getByText(post.content).count(), 0, `Expected none of the post's text.`)

            // It isn't on the group's feed for User8.
            await openFeed(reader.page, group)
            assert.equal(await postLib.getPostById(reader.page, post.id).count(), 0, `Expected the rejected post not to be on the feed.`)
            assert.equal(await reader.page.getByText(post.content).count(), 0)
        })
    })

    describe('Mentions', function() {

        // A post of User3's to their own feed, to delete when they're done.
        let feedPost = null

        before(async function() {
            // User7 is User3's friend, so nothing but the group keeps User3's
            // mention from them.
            await clearRelationship(user3.session, user3.user.id, user7.session, user7.user.id)
            await makeFriends(user3.session, user3.user.id, user7.session, user7.user.id)
        })

        after(async function() {
            if ( feedPost ) await deletePost(user3.session, feedPost.id)
            await clearRelationship(user3.session, user3.user.id, user7.session, user7.user.id)
        })

        it('As a member, mentioning someone in a group post only notifies them if they can see it.', { tags: [ 'full-regression' ] }, async function() {
            const group = await createTestGroup({ type: 'private', postPermissions: 'members', members: [ user3, user8 ] })
            const intro = postLib.uniqueText('Hi')
            const text = `${intro} @${user8.fixture.username} and @${user7.fixture.username}, this is for you.`
            const author = await openAs('user3')
            const member = await openAs('user8')
            const nonMember = await openAs('user7')

            // User3 mentions User8, a member, and User7, who isn't one. The
            // post shows their names in place of their usernames, so it's
            // found by how it starts.
            await submitInGroup(author.page, group, text)
            const authorLocator = postLib.getPostByText(author.page, intro)
            assert.equal(await authorLocator.count(), 1, `Expected the post on the group's feed.`)
            const id = await authorLocator.getAttribute('id')

            // User8 is notified, and the notification opens the post.
            const notificationText = postLib.mentionNotificationText(user3.fixture.name, text)
            const memberNotificationLocator = getNotifications(member.page, notificationText)
            await waitForNotification(member.page, memberNotificationLocator)
            assert.equal(await memberNotificationLocator.count(), 1, `Expected User8 to be notified of the mention.`)
            await memberNotificationLocator.click()
            await member.page.waitForURL((url) => url.pathname === `/group/${group.slug}/${id}`)
            await postLib.waitForPermalinkPage(member.page)
            assert.equal(await postLib.getPostById(member.page, id).count(), 1, `Expected the notification to open the post.`)

            // Then User3 mentions User7 in a post to their own feed. Once
            // User7 has been notified of that, the worker is done with the
            // group post's notifications, which it started on first.
            feedPost = await createPost(user3.session, user3.user.id, {
                visibility: 'private',
                content: `${postLib.uniqueText('Hi')} @${user7.fixture.username}, this one is for you.`
            })
            const laterNotificationText = postLib.mentionNotificationText(user3.fixture.name, feedPost.content)
            await waitForNotification(nonMember.page, getNotifications(nonMember.page, laterNotificationText))

            // User7 wasn't notified of the mention in the group.
            await openNotifications(nonMember.page)
            assert.equal(await getNotifications(nonMember.page, laterNotificationText).count(), 1)
            assert.equal(await getNotifications(nonMember.page, notificationText).count(), 0,
                `Expected User7 not to be notified of a post they can't see.`)
        })
    })
})
