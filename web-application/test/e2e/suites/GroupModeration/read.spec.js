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
 * Read GroupModeration: documentation/testing/test-cases/GroupModeration/read/
 *
 * Every case but the permission matrix: what a post the group's moderators
 * removed shows, to its readers and to its author, and the status of each
 * post in the moderation queue. Each test reads the moderation of a group of
 * its own, made through the API with User1 as its admin and User2 as its
 * moderator, with its posts flagged, and decided, through the API, unless
 * the case decides them.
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
const { flagForGroup, moderateForGroup } = require('../../../lib/groupModerations')

const { startBrowser, stopBrowser, openAs, cleanUp } = require('../../lib/browser')
const { checkSuite } = require('../../lib/suites')
const { openPage } = require('../../lib/app')
const groupLib = require('../../lib/groups')
const groupModerationLib = require('../../lib/groupModerations')
const postLib = require('../../lib/posts')

describe('Read GroupModeration', function() {

    // API sessions, for setting up and cleaning up.
    let user1 = null
    let user2 = null
    let user3 = null
    let user6 = null
    let user7 = null

    // The groups the tests make, to delete when the file is done. Deleting a
    // group deletes its posts, members and moderation.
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

    it('As a user, I can see when a post I can view has been moderated.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const group = await createTestGroup([ user3 ])
        const post = await createTestPost(user3, group, `User3's post`)
        const kept = await createTestPost(user3, group, `User3's other post`)
        await flagForGroup(user6.session, user6.user.id, group.id, post.id)
        const moderator = await openAs('user2')
        const reader = await openAs('user7')

        // User2 rejects the flagged post, without a reason.
        await groupModerationLib.openModerationQueue(moderator.page, group)
        const queuedLocator = postLib.getPostById(moderator.page, post.id)
        const statusLocator = groupModerationLib.getPostModerationStatus(queuedLocator)
        await groupModerationLib.moderate(statusLocator, 'Reject')

        // The group's feed leaves it out for User7, and shows the rest.
        await groupLib.openGroup(reader.page, group)
        await postLib.waitForPostList(reader.page)
        assert.deepEqual(await postLib.getPostIds(reader.page), [ kept.id ])
        assert.equal(await reader.page.getByText(post.content).count(), 0)

        // Its link shows it was removed by the group's moderators, in place
        // of what it said.
        const postLocator = await openPermalink(reader.page, group, post)
        await assertRemoved(postLocator, post)
    })

    it('As a post author, I can see the moderation status of my own post.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const group = await createTestGroup([ user3 ])
        const post = await createTestPost(user3, group, `User3's post`)
        const moderation = await flagForGroup(user7.session, user7.user.id, group.id, post.id)
        const reason = 'Please keep posts on topic.'
        await moderateForGroup(user2.session, user2.user.id, moderation, 'rejected', reason)
        const { page } = await openAs('user3')

        // On its own page, User3 sees it was removed, and why.
        const permalinkLocator = await openPermalink(page, group, post)
        await assertRemoved(permalinkLocator, post, reason)

        // Unlike everyone else, they still see it on the group's feed, as
        // removed.
        await groupLib.openGroup(page, group)
        await postLib.waitForPostList(page)
        const feedLocator = postLib.getPostById(page, post.id)
        assert.equal(await feedLocator.count(), 1, `Expected User3's removed post on the group's feed.`)
        await assertRemoved(feedLocator, post, reason)
    })

    it('As a group moderator, the moderation queue shows whether each post was flagged or is waiting for approval.', { tags: [ 'full-regression' ] }, async function() {
        const group = await createTestGroup([ user3, user6 ])

        // Posts of User3's, made while anyone could post, all flagged: one
        // waits on the moderators, one was approved and one rejected.
        const flagged = await createTestPost(user3, group, `User3's flagged post`)
        const approved = await createTestPost(user3, group, `User3's approved post`)
        const rejected = await createTestPost(user3, group, `User3's rejected post`)
        await flagForGroup(user7.session, user7.user.id, group.id, flagged.id)
        const approvedFlag = await flagForGroup(user7.session, user7.user.id, group.id, approved.id)
        await moderateForGroup(user2.session, user2.user.id, approvedFlag, 'approved')
        const rejectedFlag = await flagForGroup(user7.session, user7.user.id, group.id, rejected.id)
        await moderateForGroup(user2.session, user2.user.id, rejectedFlag, 'rejected')

        // Then posts need approval, and User6's waits for it.
        const response = await patchGroup(user1.session, group.id, { id: group.id, postPermissions: 'approval' })
        assert.equal(response.ok, true, `Couldn't make posts need approval: ${response.status} ${JSON.stringify(response.content)}`)
        const pending = await createTestPost(user6, group, `User6's post`)

        const { page } = await openAs('user2')
        await groupModerationLib.openModerationQueue(page, group)

        // The queue lists what's waiting, oldest first, each with what it's
        // waiting for, and leaves out what's been decided.
        assert.deepEqual(await groupModerationLib.getQueuedIds(page), [ flagged.id, pending.id ])
        const flaggedLocator = postLib.getPostById(page, flagged.id)
        const flaggedStatusLocator = groupModerationLib.getPostModerationStatus(flaggedLocator)
        assert.equal(await groupModerationLib.getModerationStatusText(flaggedStatusLocator), 'flagged')
        assert.equal(await postLib.getPostContent(flaggedLocator).innerText(), flagged.content)

        const pendingLocator = postLib.getPostById(page, pending.id)
        const pendingStatusLocator = groupModerationLib.getPostModerationStatus(pendingLocator)
        assert.equal(await groupModerationLib.getModerationStatusText(pendingStatusLocator), 'pending')
        assert.equal(await postLib.getPostContent(pendingLocator).innerText(), pending.content)
        for (const decided of [ approved, rejected ]) {
            assert.equal(await page.getByText(decided.content).count(), 0, `Expected "${decided.content}" not to be listed.`)
        }
    })
})
