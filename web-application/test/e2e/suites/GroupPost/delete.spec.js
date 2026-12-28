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
 * Delete GroupPost: documentation/testing/test-cases/GroupPost/delete/
 *
 * Every case the integration tests don't cover, and the Smoke Test's check
 * that a post's menu only offers to delete it to its author. Removing a post
 * as a moderator is in ../GroupModeration/update.spec.js. Each test deletes a
 * post in a group of its own, made through the API with User1 as its admin.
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

const { startBrowser, stopBrowser, openAs, cleanUp } = require('../../lib/browser')
const { checkSuite } = require('../../lib/suites')
const { openPage } = require('../../lib/app')
const groupLib = require('../../lib/groups')
const groupModerationLib = require('../../lib/groupModerations')
const postLib = require('../../lib/posts')
const commentLib = require('../../lib/comments')

describe('Delete GroupPost', function() {

    // API sessions, for setting up and cleaning up.
    let user1 = null
    let user2 = null
    let user3 = null
    let user6 = null

    // The groups the tests make, to delete when the file is done. Deleting a
    // group deletes its posts, comments and members.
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
     * Make a Public Group of User1's, through the API, with User2 as its
     * moderator, and User3 and User6 as plain members.
     *
     * @returns {Promise<Group>}
     */
    const createTestGroup = async function() {
        const title = `Public Group ${groupLib.uniqueTag()}`
        const group = await createGroup(user1.session, {
            type: 'open',
            title: title,
            slug: title.toLowerCase().replaceAll(' ', '-')
        })
        groups.push(group)

        for (const member of [ user2, user3, user6 ]) {
            await addConfirmedMember(user1.session, member.session, group.id, member.user.id)
        }
        await setGroupMemberRole(user1.session, group.id, user2.user.id, 'moderator')
        return group
    }

    /**
     * Post in `group`, through the API, as User3.
     *
     * @param {Group} group
     * @param {string} label What the post is, for its text.
     *
     * @returns {Promise<Post>}
     */
    const createUser3sPost = async function(group, label) {
        return await createGroupPost(user3.session, user3.user.id, group.id, group.type, {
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
     * Open `post`'s permalink, in `group`, which shows its comments, and get
     * the post.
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
     * Assert that `post` is gone, with `comments`, for the user whose window
     * `page` is: it isn't on `group`'s feed, and its permalink shows the 404.
     *
     * @param {Page} page
     * @param {Group} group
     * @param {Post} post
     * @param {string[]} comments The text of each comment the post had.
     *
     * @returns {Promise<void>}
     */
    const assertGone = async function(page, group, post, comments) {
        await groupLib.openGroup(page, group)
        await postLib.waitForPostList(page)
        assert.equal(await postLib.getPostById(page, post.id).count(), 0, `Expected the deleted post to be gone from the group's feed.`)
        for (const text of [ post.content, ...comments ]) {
            assert.equal(await page.getByText(text).count(), 0, `Expected "${text}" to be gone from the group's feed.`)
        }

        await openPage(page, `/group/${group.slug}/${post.id}`)
        await postLib.waitForPermalinkPage(page)
        assert.equal(await postLib.getPostNotFoundError(page).count(), 1, `Expected the 404 on the deleted post's permalink.`)
        assert.equal(await postLib.getPostById(page, post.id).count(), 0)
        assert.equal(await postLib.getReactionsButton(page).count(), 0, `Expected none of the post's reactions.`)
        for (const text of [ post.content, ...comments ]) {
            assert.equal(await page.getByText(text).count(), 0, `Expected "${text}" to be gone from the post's permalink.`)
        }
    }

    /**
     * Get how many posts `group` has, as its badge on the user's own groups
     * page says.
     *
     * @param {Page} page A window of one of the group's members.
     * @param {Group} group
     *
     * @returns {Promise<number>}
     */
    const getPostCount = async function(page, group) {
        await openPage(page, '/groups')
        await groupLib.waitForGroupList(page)
        const badgeLocator = groupLib.getGroupBadge(page, group)
        assert.equal(await badgeLocator.count(), 1, `Expected ${group.title} on Your Groups.`)
        const counts = await groupLib.getGroupCounts(badgeLocator)
        return counts.posts
    }

    it('As a post author, I can delete my own group post.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const group = await createTestGroup()
        const post = await createUser3sPost(group, `User3's post`)
        const commentText = postLib.uniqueText(`User6's comment`)
        const author = await openAs('user3')
        const commenter = await openAs('user6')
        const reader = await openAs('user7')

        // User6 comments on User3's post, and User3 deletes it.
        const commentedLocator = await openPermalink(commenter.page, group, post)
        await commentLib.commentOn(commentedLocator, commentText)
        const postLocator = await openPostInGroup(author.page, group, post)
        await postLib.deletePost(author.page, postLocator)

        // It's gone from the group for User3, and its permalink is the 404
        // for User7 too.
        await assertGone(author.page, group, post, [ commentText ])
        await assertGone(reader.page, group, post, [ commentText ])
    })

    it('A non-author cannot delete a group post.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const group = await createTestGroup()
        const post = await createUser3sPost(group, `User3's post`)
        const moderator = await openAs('user2')
        const author = await openAs('user3')

        // User2, a moderator of the group, isn't offered to delete it.
        const moderatorLocator = await openPostInGroup(moderator.page, group, post)
        const moderatorItems = await groupModerationLib.getPostMenuItemNames(moderatorLocator)
        assert.equal(moderatorItems.includes('Copy Link'), true, `Expected the post's menu: ${JSON.stringify(moderatorItems)}`)
        assert.equal(moderatorItems.includes('Delete'), false, `Expected no "Delete" on someone else's post: ${JSON.stringify(moderatorItems)}`)

        // User3, its author, is.
        const authorLocator = await openPostInGroup(author.page, group, post)
        const authorItems = await groupModerationLib.getPostMenuItemNames(authorLocator)
        assert.equal(authorItems.includes('Delete'), true, `Expected "Delete" on one's own post: ${JSON.stringify(authorItems)}`)
    })

    it('As a post author, deleting a group post removes its comments and reactions.', { tags: [ 'full-regression' ] }, async function() {
        const group = await createTestGroup()
        const kept = await createUser3sPost(group, `User3's post to keep`)
        const doomed = await createUser3sPost(group, `User3's post to delete`)
        const user6sComment = postLib.uniqueText(`User6's comment`)
        const user2sComment = postLib.uniqueText(`User2's comment`)
        const author = await openAs('user3')
        const firstMember = await openAs('user6')
        const secondMember = await openAs('user2')

        // User6 and User2 comment on the post and react to it.
        const firstLocator = await openPermalink(firstMember.page, group, doomed)
        await commentLib.commentOn(firstLocator, user6sComment)
        await postLib.react(firstLocator, 'Like')
        const secondLocator = await openPermalink(secondMember.page, group, doomed)
        await commentLib.commentOn(secondLocator, user2sComment)
        await postLib.react(secondLocator, 'Dislike')

        // Before User3 deletes it, the group counts two posts, and the post
        // shows the comments and reactions.
        assert.equal(await getPostCount(author.page, group), 2)
        const permalinkLocator = await openPermalink(author.page, group, doomed)
        assert.equal(await permalinkLocator.getByText(user6sComment).count(), 1, `Expected User6's comment on the post.`)
        assert.equal(await permalinkLocator.getByText(user2sComment).count(), 1, `Expected User2's comment on the post.`)
        assert.equal(await postLib.getReactionsButton(permalinkLocator).count(), 1, `Expected the post's reactions.`)

        const postLocator = await openPostInGroup(author.page, group, doomed)
        await postLib.deletePost(author.page, postLocator)

        // It's gone, with its comments and reactions, for User3 and for those
        // who made them...
        for (const viewer of [ author, firstMember, secondMember ]) {
            await assertGone(viewer.page, group, doomed, [ user6sComment, user2sComment ])
        }

        // ...and the group counts one post: the one that's left.
        assert.equal(await getPostCount(author.page, group), 1)
        const keptLocator = await openPostInGroup(author.page, group, kept)
        assert.equal(await postLib.getPostContent(keptLocator).innerText(), kept.content)
    })
})
