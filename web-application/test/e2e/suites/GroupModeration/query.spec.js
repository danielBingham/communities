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
 * Query GroupModeration: documentation/testing/test-cases/GroupModeration/query/
 *
 * The cases that need the UI: a group's moderation queue, under "Moderation"
 * in the group menu's "More", what it lists, in what order, and its paging.
 * The rest ask the API for the queue directly (refused, not found, filtered
 * by status) and are left to the integration tests. Each test queries a
 * group of its own, made through the API with User1 as its admin and User2
 * as its moderator, with what's waiting in it flagged through the API,
 * unless the case flags it.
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
    patchGroup,
    addConfirmedMember,
    setGroupMemberRole
} = require('../../../lib/groups')
const { createGroupPost } = require('../../../lib/posts')
const { addComment } = require('../../../lib/postComments')
const { flagForGroup } = require('../../../lib/groupModerations')

const { startBrowser, stopBrowser, openAs, cleanUp } = require('../../lib/browser')
const { checkSuite } = require('../../lib/suites')
const { openPage } = require('../../lib/app')
const groupLib = require('../../lib/groups')
const groupModerationLib = require('../../lib/groupModerations')
const postLib = require('../../lib/posts')
const commentLib = require('../../lib/comments')

describe('Query GroupModeration', function() {

    // API sessions, for setting up and cleaning up.
    let user1 = null
    let user2 = null
    let user3 = null
    let user4 = null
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
            'user4': { name: 'Test User4' },
            'user7': { name: 'Test User7' },
            'user-site-moderator': { name: 'Test User Site Moderator', siteRole: 'moderator' }
        })

        user1 = await loginAs('user1')
        user2 = await loginAs('user2')
        user3 = await loginAs('user3')
        user4 = await loginAs('user4')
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
     * Reject `postLocator`'s flag for the site's moderators, as a site
     * moderator, from "Moderate for Site" in its menu, and wait for the
     * decision to be saved.
     *
     * @param {Locator} postLocator A post flagged for the site's moderators,
     * in a site moderator's window.
     *
     * @returns {Promise<void>}
     */
    const rejectForSite = async function(postLocator) {
        const page = postLocator.page()
        await postLib.choosePostAction(postLocator, 'Moderate for Site')

        // The dialog has no heading, so it's found by its reason field.
        const dialogLocator = page.getByRole('dialog').filter({ has: page.getByRole('textbox', { name: 'Moderation Reason (Optional)', exact: true }) })
        const rejected = page.waitForResponse((response) => response.request().method() === 'PATCH'
            && /\/admin\/moderation\/[^/]+$/.test(new URL(response.url()).pathname))
        await dialogLocator.getByRole('button', { name: 'Reject', exact: true }).click()
        const response = await rejected
        if ( ! response.ok() ) {
            throw new Error(`Rejecting the post for the site failed: ${response.status()} ${await response.text()}`)
        }
        await dialogLocator.waitFor({ state: 'detached' })
    }

    it(`As a group moderator, I can see what's waiting for moderation in my group.`, { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        // User3 posted while anyone could; now posts need approval.
        const group = await createTestGroup([ user3, user4 ])
        const post = await createTestPost(user3, group, `User3's post`)
        const response = await patchGroup(user1.session, group.id, { id: group.id, postPermissions: 'approval' })
        assert.equal(response.ok, true, `Couldn't make posts need approval: ${response.status} ${JSON.stringify(response.content)}`)

        const member = await openAs('user4')
        const moderator = await openAs('user2')

        // User4 flags User3's post, then posts, which waits for approval.
        await groupLib.openGroup(member.page, group)
        await postLib.waitForPostList(member.page)
        const postLocator = postLib.getPostById(member.page, post.id)
        await groupModerationLib.flagPostForGroup(postLocator)

        const text = postLib.uniqueText(`User4's post`)
        await groupLib.openGroupPostForm(member.page, group)
        await groupLib.getGroupPostFormTextbox(member.page, group).fill(text)
        await postLib.submitPost(member.page, `/group/${group.slug}`)
        await postLib.waitForPostList(member.page)
        const heldLocator = postLib.getPostByText(member.page, text)
        const heldStatusLocator = groupModerationLib.getPostModerationStatus(heldLocator)
        assert.equal(await groupModerationLib.getModerationStatusText(heldStatusLocator), 'pending')
        const heldId = await heldLocator.getAttribute('id')

        // User2 opens the group's moderation queue from its menu: both are
        // there, oldest first, and the header counts them.
        await groupModerationLib.openModerationQueue(moderator.page, group)
        assert.equal(await groupModerationLib.getQueueCount(moderator.page).innerText(), 'Showing 1 to 2 of 2 Requests for Moderation')
        assert.deepEqual(await groupModerationLib.getQueuedIds(moderator.page), [ post.id, heldId ])
        const flaggedLocator = postLib.getPostById(moderator.page, post.id)
        const flaggedStatusLocator = groupModerationLib.getPostModerationStatus(flaggedLocator)
        assert.equal(await postLib.getPostContent(flaggedLocator).innerText(), post.content)
        assert.equal(await groupModerationLib.getModerationStatusText(flaggedStatusLocator), 'flagged')

        const pendingLocator = postLib.getPostById(moderator.page, heldId)
        const pendingStatusLocator = groupModerationLib.getPostModerationStatus(pendingLocator)
        assert.equal(await postLib.getPostContent(pendingLocator).innerText(), text)
        assert.equal(await groupModerationLib.getModerationStatusText(pendingStatusLocator), 'pending')
    })

    it(`As a member, I can't open my group's moderation queue.`, { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const group = await createTestGroup([ user3 ])
        const member = await openAs('user3')
        const moderator = await openAs('user2')

        /**
         * Open the group, and get the items in its "More" menu.
         *
         * @param {Page} page
         *
         * @returns {Promise<string[]>}
         */
        const getMoreItems = async function(page) {
            await groupLib.openGroup(page, group)
            await groupLib.openMoreMenu(page)
            const texts = await groupLib.getMoreMenuItems(page).allInnerTexts()
            return texts.map((item) => item.trim())
        }

        // User2, who moderates the group, is offered "Moderation"...
        const moderatorItems = await getMoreItems(moderator.page)
        assert.equal(moderatorItems.includes('Moderation'), true, `Expected User2 to be offered "Moderation": ${JSON.stringify(moderatorItems)}`)

        // ...and User3, a member, isn't.
        const memberItems = await getMoreItems(member.page)
        assert.equal(memberItems.includes('Leave'), true, `Expected the member's "More" menu: ${JSON.stringify(memberItems)}`)
        assert.equal(memberItems.includes('Moderation'), false, `Expected User3 not to be offered "Moderation": ${JSON.stringify(memberItems)}`)
    })

    it('As a group moderator, flagged comments are in the queue too.', { tags: [ 'full-regression' ] }, async function() {
        const group = await createTestGroup([ user3 ])
        const post = await createTestPost(user2, group, `User2's post`)
        const comment = await addComment(user3.session, post.id, postLib.uniqueText(`User3's comment`))
        const flagger = await openAs('user2')
        const admin = await openAs('user1')

        // User2 flags User3's comment on their post.
        const postLocator = await openPermalink(flagger.page, group, post)
        const flaggedLocator = commentLib.getCommentById(postLocator, comment.id)
        await groupModerationLib.flagCommentForGroup(flaggedLocator)

        // User1 finds it in the queue, with a link to the post it's on...
        await groupModerationLib.openModerationQueue(admin.page, group)
        assert.deepEqual(await groupModerationLib.getQueuedIds(admin.page), [ comment.id ])
        const cardLocator = groupModerationLib.getQueuedCommentCard(admin.page, comment.id)
        const commentLocator = commentLib.getCommentById(cardLocator, comment.id)
        const statusLocator = groupModerationLib.getCommentModerationStatus(commentLocator)
        assert.equal(await commentLib.getCommentContent(commentLocator).innerText(), comment.content)
        assert.equal(await groupModerationLib.getModerationStatusText(statusLocator), 'flagged')
        const contextLocator = cardLocator.getByRole('link', { name: 'View Context', exact: true })
        assert.equal(await contextLocator.getAttribute('href'), `/group/${group.slug}/${post.id}#comment-${comment.id}`)

        // ...which opens it, with the comment.
        await contextLocator.click()
        await admin.page.waitForURL((url) => url.pathname === `/group/${group.slug}/${post.id}`)
        await postLib.waitForPermalinkPage(admin.page)
        const contextPostLocator = postLib.getPostById(admin.page, post.id)
        const contextCommentLocator = commentLib.getCommentById(contextPostLocator, comment.id)
        assert.equal(await postLib.getPostContent(contextPostLocator).innerText(), post.content)
        assert.equal(await commentLib.getCommentContent(contextCommentLocator).innerText(), comment.content)
    })

    it('As a group moderator, the queue only lists what still needs a decision.', { tags: [ 'full-regression' ] }, async function() {
        const group = await createTestGroup([ user3 ])
        const approved = await createTestPost(user3, group, `User3's post to approve`)
        const rejected = await createTestPost(user3, group, `User3's post to reject`)
        await flagForGroup(user7.session, user7.user.id, group.id, approved.id)
        await flagForGroup(user7.session, user7.user.id, group.id, rejected.id)
        const { page } = await openAs('user1')

        // User1 approves one and rejects the other, from the queue.
        await groupModerationLib.openModerationQueue(page, group)
        assert.deepEqual(await groupModerationLib.getQueuedIds(page), [ approved.id, rejected.id ])
        const approvedLocator = postLib.getPostById(page, approved.id)
        const approvedStatusLocator = groupModerationLib.getPostModerationStatus(approvedLocator)
        await groupModerationLib.moderate(approvedStatusLocator, 'Approve')

        const rejectedLocator = postLib.getPostById(page, rejected.id)
        const rejectedStatusLocator = groupModerationLib.getPostModerationStatus(rejectedLocator)
        await groupModerationLib.moderate(rejectedStatusLocator, 'Reject')

        // Fresh from the server, neither is listed.
        await groupModerationLib.openModerationQueue(page, group)
        assert.equal(await groupModerationLib.getQueueCount(page).innerText(), 'Showing 0 posts')
        assert.deepEqual(await groupModerationLib.getQueuedIds(page), [])
    })

    it('As a group moderator, the queue leaves out what site moderators already removed.', { tags: [ 'full-regression' ] }, async function() {
        const group = await createTestGroup([ user3 ])
        const post = await createTestPost(user3, group, `User3's post`)
        const other = await createTestPost(user3, group, `User3's other post`)
        await flagForGroup(user7.session, user7.user.id, group.id, other.id)
        const flagger = await openAs('user2')
        const siteModerator = await openAs('user-site-moderator')
        const admin = await openAs('user1')

        // User2 flags User3's post for the group's moderators, and then for
        // the site's.
        const postLocator = await openPermalink(flagger.page, group, post)
        await groupModerationLib.flagPostForGroup(postLocator)
        await postLib.flagPost(postLocator)

        // The site moderator rejects it.
        const siteModeratorLocator = await openPermalink(siteModerator.page, group, post)
        await rejectForSite(siteModeratorLocator)

        // User1's queue leaves it out, and lists the other flagged post.
        await groupModerationLib.openModerationQueue(admin.page, group)
        assert.deepEqual(await groupModerationLib.getQueuedIds(admin.page), [ other.id ])
        assert.equal(await admin.page.getByText(post.content).count(), 0, `Expected User3's removed post not to be listed.`)
    })

    it('As a group moderator, I can page through a long queue.', { tags: [ 'full-regression' ] }, async function() {
        const group = await createTestGroup([ user3 ])

        // 21 flagged posts: a page of 20, and one more.
        const posts = []
        for (let index = 1; index <= 21; index++) {
            const post = await createTestPost(user3, group, `User3's post ${index}`)
            await flagForGroup(user7.session, user7.user.id, group.id, post.id)
            posts.push(post)
        }
        const { page } = await openAs('user1')

        // The first page lists the first 20, oldest first.
        await groupModerationLib.openModerationQueue(page, group)
        assert.equal(await groupModerationLib.getQueueCount(page).innerText(), 'Showing 1 to 20 of 21 Requests for Moderation')
        assert.equal(await groupModerationLib.getQueuePageNumber(page).innerText(), '1 of 2')
        const firstPage = await groupModerationLib.getQueuedIds(page)
        const firstTwentyPosts = posts.slice(0, 20)
        const firstTwentyIds = firstTwentyPosts.map((post) => post.id)
        assert.deepEqual(firstPage, firstTwentyIds)

        // The next lists the last, which wasn't on the first.
        await groupModerationLib.goToQueuePage(page, group, 'Next')
        const url = new URL(page.url())
        assert.equal(url.searchParams.get('page'), '2')
        assert.equal(await groupModerationLib.getQueueCount(page).innerText(), 'Showing 21 to 21 of 21 Requests for Moderation')
        assert.equal(await groupModerationLib.getQueuePageNumber(page).innerText(), '2 of 2')
        assert.deepEqual(await groupModerationLib.getQueuedIds(page), [ posts[20].id ])

        // And back.
        await groupModerationLib.goToQueuePage(page, group, 'Previous')
        assert.deepEqual(await groupModerationLib.getQueuedIds(page), firstPage)
    })
})
