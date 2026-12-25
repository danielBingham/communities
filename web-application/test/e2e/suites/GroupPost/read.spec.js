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
 * Read GroupPost: documentation/testing/test-cases/GroupPost/read/
 *
 * Every case the integration tests don't cover. The integration tests cover
 * who may read the posts of each kind of group at the API
 * (PostController/getPost.spec.js and getPosts/); these check the pages show
 * what the API allows. The groups, their members and their posts, with the
 * moderation of the removed ones, are set up through the API.
 *
 * Each test is tagged with every suite it's in (see ../../lib/suites.js):
 * all of them 'full-regression', and the Smoke Test's cases 'smoke-test'
 * too.
 ******************************************************************************/

const { describe, it, before, after, afterEach } = require('node:test')
const assert = require('node:assert/strict')

const { loginAs } = require('../../../lib/authentication')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../lib/testUsers')
const { createGroup, deleteGroup, addConfirmedMember } = require('../../../lib/groups')
const { createGroupPost } = require('../../../lib/posts')
const { flagForGroup, moderateForGroup } = require('../../../lib/groupModerations')
const { flagForSite, moderateForSite } = require('../../../lib/siteModerations')

const { startBrowser, stopBrowser, openAs, cleanUp } = require('../../lib/browser')
const { checkSuite } = require('../../lib/suites')
const { openPage } = require('../../lib/app')
const groupLib = require('../../lib/groups')
const groupModerationLib = require('../../lib/groupModerations')
const postLib = require('../../lib/posts')

describe('Read GroupPost', function() {

    // API sessions, for setting up and cleaning up.
    let user1 = null
    let user3 = null
    let user5 = null
    let user6 = null
    let user7 = null
    let siteModerator = null

    // A group of each kind, made through the API by User1, their admin, with
    // User3 as a member and a post of User1's. User7 isn't in any.
    let publicGroup = null
    let privateGroup = null
    let hiddenGroup = null
    let publicPost = null
    let privatePost = null
    let hiddenPost = null

    // Every group the tests make, to delete when the file is done. Deleting a
    // group deletes its posts, members and moderation.
    const groups = []

    /**
     * Make a group of User1's, through the API, with `members` as its plain
     * members.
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

    before(async function() {
        await startBrowser()

        await createSuiteUsers({
            'user1': { name: 'Test User1' },
            'user3': { name: 'Test User3' },
            'user5': { name: 'Test User5' },
            'user6': { name: 'Test User6' },
            'user7': { name: 'Test User7' },
            'user-site-moderator': { name: 'Test User Site Moderator', siteRole: 'moderator' }
        })

        user1 = await loginAs('user1')
        user3 = await loginAs('user3')
        user5 = await loginAs('user5')
        user6 = await loginAs('user6')
        user7 = await loginAs('user7')
        siteModerator = await loginAs('user-site-moderator')

        publicGroup = await createTestGroup('Public Group', 'open', [ user3 ])
        publicPost = await createTestPost(user1, publicGroup, 'A post in the Public Group')
        privateGroup = await createTestGroup('Private Group', 'private', [ user3 ])
        privatePost = await createTestPost(user1, privateGroup, 'A post in the Private Group')
        hiddenGroup = await createTestGroup('Hidden Group', 'hidden', [ user3 ])
        hiddenPost = await createTestPost(user1, hiddenGroup, 'A post in the Hidden Group')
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
     * Open `group`'s feed, assert that it shows `post`, and get it.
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
        assert.equal(await postLib.getPostContent(postLocator).innerText(), post.content)
        return postLocator
    }

    /**
     * Open `post`'s permalink, in `group`, and wait for it to load.
     *
     * @param {Page} page
     * @param {Group} group
     * @param {Post} post
     *
     * @returns {Promise<void>}
     */
    const openPermalink = async function(page, group, post) {
        await openPage(page, `/group/${group.slug}/${post.id}`)
        await postLib.waitForPermalinkPage(page)
    }

    /**
     * Assert that the permalink open on `page` shows the 404, and nothing of
     * `post`.
     *
     * @param {Page} page A window on the post's permalink.
     * @param {Post} post
     *
     * @returns {Promise<void>}
     */
    const assertPostNotFound = async function(page, post) {
        assert.equal(await postLib.getPostNotFoundError(page).count(), 1, `Expected the 404 on the post's permalink.`)
        assert.equal(await postLib.getPostById(page, post.id).count(), 0)
        assert.equal(await page.getByText(post.content).count(), 0)
    }

    /**
     * Get what the permalink open on `page` shows in place of the content of
     * `post`, which was removed, having asserted that it shows nothing of what
     * the post said. Only the post is checked for that, not the whole page:
     * its author's notification of the removal, in the header, quotes it.
     *
     * @param {Page} page A window on the post's permalink.
     * @param {Post} post
     *
     * @returns {Promise<string>}
     */
    const getRemovalNotice = async function(page, post) {
        const postLocator = postLib.getPostById(page, post.id)
        assert.equal(await postLocator.count(), 1, `Expected the removed post on its permalink.`)
        assert.equal(await postLocator.getByText(post.content).count(), 0, `Expected none of the post's text.`)
        return await postLib.getPostContent(postLocator).innerText()
    }

    it('As a non-member, I can read the posts of a Public Group only.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const { page } = await openAs('user7')

        await openPostInGroup(page, publicGroup, publicPost)

        // The Private Group's page says its content is private, and shows no
        // posts.
        await groupLib.openGroup(page, privateGroup)
        await groupLib.getPrivateContentMessage(page).waitFor()
        assert.deepEqual(await postLib.getPostIds(page), [])
        assert.equal(await page.getByText(privatePost.content).count(), 0)

        // The Hidden Group's is the 404.
        await groupLib.openGroup(page, hiddenGroup)
        assert.equal(await groupLib.getGroupNotFoundError(page).count(), 1, `Expected the 404 for the Hidden Group.`)
        assert.equal(await page.getByText(hiddenGroup.title).count(), 0)
        assert.equal(await page.getByText(hiddenPost.content).count(), 0)
    })

    it('As a member, I can read the posts of every group I belong to.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const { page } = await openAs('user3')

        await openPostInGroup(page, publicGroup, publicPost)
        await openPostInGroup(page, hiddenGroup, hiddenPost)
        const postLocator = await openPostInGroup(page, privateGroup, privatePost)

        // User3 follows the Private Group post's permalink: it opens on a page
        // of its own.
        const permalink = await postLib.getPermalink(postLocator)
        assert.equal(permalink, `/group/${privateGroup.slug}/${privatePost.id}`)
        await postLocator.locator(`a[href="${permalink}"]`).click()
        await page.waitForURL((url) => url.pathname === permalink)
        await page.getByRole('button', { name: 'Back to Group', exact: true }).waitFor()
        await postLib.waitForPermalinkPage(page)
        assert.equal(await postLocator.count(), 1, `Expected the post on its permalink.`)
        assert.equal(await postLib.getPostContent(postLocator).innerText(), privatePost.content)
    })

    it('As a user, a group post I cannot see is not reachable by permalink.', { tags: [ 'full-regression' ] }, async function() {
        const member = await openAs('user3')
        const nonMember = await openAs('user7')

        const postLocator = await openPostInGroup(member.page, privateGroup, privatePost)
        const permalink = await postLib.getPermalink(postLocator)

        await openPage(nonMember.page, permalink)
        await postLib.waitForPermalinkPage(nonMember.page)
        await assertPostNotFound(nonMember.page, privatePost)
    })

    it('As a member, group posts appear in my feed.', { tags: [ 'full-regression' ] }, async function() {
        const group = await createTestGroup('Public Group', 'open', [ user3 ])
        const post = await createTestPost(user1, group, 'A post for the feed')
        const { page } = await openAs('user3')
        const postLocator = postLib.getPostById(page, post.id)
        const otherLocator = postLib.getPostById(page, privatePost.id)

        // The post is on User3's feed, as in the group.
        await openPage(page, '/')
        await postLib.waitForPostList(page)
        assert.equal(await postLocator.count(), 1, `Expected the group's post on User3's feed.`)
        assert.equal(await postLib.getPostContent(postLocator).innerText(), post.content)
        const groupLinkLocator = postLib.getPostGroupLink(postLocator)
        assert.equal(await groupLinkLocator.innerText(), group.title)
        assert.equal(await groupLinkLocator.getAttribute('href'), `/group/${group.slug}`)

        // User3 leaves the group: its post goes from their feed, and the
        // Private Group's, which they're still in, stays.
        await groupLib.openGroup(page, group)
        await groupLib.leaveGroup(page)
        await openPage(page, '/')
        await postLib.waitForPostList(page)
        assert.equal(await postLocator.count(), 0, `Expected the group's post to be gone from User3's feed.`)
        assert.equal(await page.getByText(post.content).count(), 0)
        assert.equal(await otherLocator.count(), 1, `Expected the post in a group User3 is still in to stay.`)
    })

    describe('Removed posts', function() {

        it(`As a member, a group post the group's moderators rejected is hidden from me, even by its link.`, { tags: [ 'full-regression' ] }, async function() {
            const group = await createTestGroup('Public Group', 'open', [ user3, user5 ])
            const post = await createTestPost(user3, group, `User3's post`)
            const reason = 'Please keep posts on topic.'
            const moderation = await flagForGroup(user7.session, user7.user.id, group.id, post.id)
            await moderateForGroup(user1.session, user1.user.id, moderation, 'rejected', reason)
            const member = await openAs('user5')
            const author = await openAs('user3')

            // It isn't on the group's feed for User5, and its link shows only
            // that it was removed.
            await groupLib.openGroup(member.page, group)
            await postLib.waitForPostList(member.page)
            assert.deepEqual(await postLib.getPostIds(member.page), [])
            await openPermalink(member.page, group, post)
            const memberNotice = await getRemovalNotice(member.page, post)
            assert.equal(memberNotice.startsWith('Post removed by a Group moderator'), true,
                `Expected to be told a Group moderator removed the post: "${memberNotice}"`)

            // For User3, it shows that, with the reason.
            await openPermalink(author.page, group, post)
            const authorNotice = await getRemovalNotice(author.page, post)
            assert.equal(authorNotice, groupModerationLib.removedPostText(reason))
        })

        it(`As a member, a group post site moderators removed isn't found by its link, except by its author.`, { tags: [ 'full-regression' ] }, async function() {
            const group = await createTestGroup('Private Group', 'private', [ user3, user6 ])
            const post = await createTestPost(user3, group, `User3's post`)
            const moderation = await flagForSite(user6.session, user6.user.id, post.id)
            await moderateForSite(siteModerator.session, siteModerator.user.id, moderation, 'rejected')
            const member = await openAs('user6')
            const author = await openAs('user3')

            // For User6, there's no such post.
            await openPermalink(member.page, group, post)
            await assertPostNotFound(member.page, post)
            assert.equal(await member.page.getByText('That post does not seem to exist.').count(), 1,
                `Expected to be told the post doesn't seem to exist.`)

            // User3 sees that it was removed.
            await openPermalink(author.page, group, post)
            assert.equal(await getRemovalNotice(author.page, post), 'Post removed by a Site moderator.')
        })
    })
})
