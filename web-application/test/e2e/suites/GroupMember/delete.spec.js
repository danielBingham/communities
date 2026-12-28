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
 * Delete GroupMember: documentation/testing/test-cases/GroupMember/delete/
 *
 * Every case the integration tests don't cover. They cover who may remove
 * whom, and the last admin, at the API (GroupMemberController/
 * deleteGroupMember.spec.js); these check leaving, removing, declining and
 * cancelling from the group's page, and what the user sees after. Each test
 * leaves or removes members of groups of its own, made through the API with
 * User1 as their admin and User2 as their moderator.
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
    createSubgroup,
    deleteGroup,
    addConfirmedMember,
    inviteToGroup,
    requestToJoinGroup,
    setGroupMemberRole
} = require('../../../lib/groups')
const { createGroupPost } = require('../../../lib/posts')
const { addComment } = require('../../../lib/postComments')

const { startBrowser, stopBrowser, openAs, cleanUp } = require('../../lib/browser')
const { checkSuite } = require('../../lib/suites')
const { openPage, getNotifications, waitForNotification, openNotifications } = require('../../lib/app')
const groupLib = require('../../lib/groups')
const groupMemberLib = require('../../lib/groupMembers')
const postLib = require('../../lib/posts')
const commentLib = require('../../lib/comments')

describe('Delete GroupMember', function() {

    // API sessions, for setting up and cleaning up.
    let user1 = null
    let user2 = null
    let user3 = null
    let user6 = null
    let user7 = null
    let user8 = null

    // The top level groups the tests make, to delete when the file is done.
    // Deleting a group deletes its subgroups, posts and members.
    const groups = []

    // A post of User1's in each group, by the group's id.
    const posts = {}

    before(async function() {
        await startBrowser()

        await createSuiteUsers({
            'user1': { name: 'Test User1' },
            'user2': { name: 'Test User2' },
            'user3': { name: 'Test User3' },
            'user6': { name: 'Test User6' },
            'user7': { name: 'Test User7' },
            'user8': { name: 'Test User8' }
        })

        user1 = await loginAs('user1')
        user2 = await loginAs('user2')
        user3 = await loginAs('user3')
        user6 = await loginAs('user6')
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
        await deleteSuiteUsers()
    })

    /**
     * Make a group of User1's, through the API, with User2 as its moderator,
     * `members` as its members, and a post of User1's in it.
     *
     * @param {string} label What the case calls it: 'Public Group', ...
     * @param {string} type 'open', 'private' or 'hidden'; for a subgroup, its
     * compound type ('private-open', ...).
     * @param {Object[]} members Its other members, as loginAs() returns
     * them.
     * @param {Group} [parent] For a subgroup, its parent.
     *
     * @returns {Promise<Group>}
     */
    const createTestGroup = async function(label, type, members, parent) {
        const title = `${label} ${groupLib.uniqueTag()}`
        const fields = { title: title, slug: title.toLowerCase().replaceAll(' ', '-') }
        const group = parent
            ? await createSubgroup(user1.session, parent.id, type, fields)
            : await createGroup(user1.session, { type: type, ...fields })
        if ( ! parent ) {
            groups.push(group)
        }

        await addConfirmedMember(user1.session, user2.session, group.id, user2.user.id)
        await setGroupMemberRole(user1.session, group.id, user2.user.id, 'moderator')
        for (const member of members) {
            await addConfirmedMember(user1.session, member.session, group.id, member.user.id)
        }

        posts[group.id] = await createGroupPost(user1.session, user1.user.id, group.id, type === 'open' ? 'open' : 'private', {
            content: postLib.uniqueText(`A post in the ${label}`)
        })
        return group
    }

    /**
     * Open `group`'s list of members, from its page, as a person does.
     *
     * @param {Page} page
     * @param {Group} group
     *
     * @returns {Promise<void>}
     */
    const openMembers = async function(page, group) {
        await groupLib.openGroup(page, group)
        await groupMemberLib.openMemberList(page, 'Members')
    }

    /**
     * Open Your Groups, the Groups page, and get whether it lists `group`.
     *
     * @param {Page} page
     * @param {Group} group
     *
     * @returns {Promise<boolean>}
     */
    const isInYourGroups = async function(page, group) {
        await openPage(page, '/groups')
        await groupLib.waitForGroupList(page)
        return await groupLib.getGroupBadge(page, group).count() > 0
    }

    /**
     * Open the feed, and get whether it shows `group`'s post.
     *
     * @param {Page} page
     * @param {Group} group
     *
     * @returns {Promise<boolean>}
     */
    const isInFeed = async function(page, group) {
        await openPage(page, '/')
        await postLib.waitForPostList(page)
        return await postLib.getPostById(page, posts[group.id].id).count() > 0
    }

    it('As a member, I can leave a group.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const group = await createTestGroup('Public Group', 'open', [ user3 ])
        const { page } = await openAs('user3')

        // Before: User3's feed has the group's post.
        assert.equal(await isInFeed(page, group), true, `Expected the group's post in User3's feed.`)

        await groupLib.openGroup(page, group)
        await groupLib.leaveGroup(page)

        // User3 is gone from the group's members...
        await openMembers(page, group)
        assert.equal(await groupMemberLib.getMemberBadge(page, user3.fixture).count(), 0, `Expected User3 gone from the members.`)
        assert.equal(await groupMemberLib.getMemberBadge(page, user1.fixture).count(), 1, `Expected User1 still in the members.`)

        // ...and their feed no longer has its post.
        assert.equal(await isInFeed(page, group), false, `Expected the group's post gone from User3's feed.`)
        assert.equal(await page.getByText(posts[group.id].content).count(), 0)
    })

    it('As a group moderator, I can remove a member.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const group = await createTestGroup('Public Group', 'open', [ user3 ])
        const { page } = await openAs('user2')

        await openMembers(page, group)
        const badgeLocator = groupMemberLib.getMemberBadge(page, user3.fixture)
        assert.equal(await badgeLocator.count(), 1, `Expected User3 in the members.`)

        // Removed, User3's off the list (takeMemberAction() waits for that),
        // and stays off it on a fresh page.
        await groupMemberLib.takeMemberAction(badgeLocator, 'Remove Member')
        await openMembers(page, group)
        assert.equal(await badgeLocator.count(), 0, `Expected User3 gone from the members.`)
        assert.equal(await groupMemberLib.getMemberBadge(page, user2.fixture).count(), 1, `Expected User2 still in the members.`)
    })

    it('As a member, leaving a group is confirmed before it takes effect.', { tags: [ 'full-regression' ] }, async function() {
        const group = await createTestGroup('Public Group', 'open', [ user3 ])
        const { page } = await openAs('user3')
        const questionLocator = groupLib.getLeaveGroupDialog(page)

        await groupLib.openGroup(page, group)
        await groupLib.chooseMoreAction(page, 'Leave')

        // It asks. Cancel: User3 stays.
        await questionLocator.waitFor()
        assert.equal(await questionLocator.isVisible(), true, `Expected to be asked whether to leave the group.`)
        await questionLocator.getByRole('button', { name: 'Cancel', exact: true }).click()
        await questionLocator.waitFor({ state: 'detached' })

        await openMembers(page, group)
        assert.equal(await groupMemberLib.getMemberBadge(page, user3.fixture).count(), 1, `Expected User3 still a member.`)
        await groupLib.openMoreMenu(page)
        assert.equal(await groupLib.getMoreMenuItems(page).getByRole('button', { name: 'Leave', exact: true }).count(), 1, `Expected to still be offered "Leave".`)
    })

    it('As a user who left a Hidden Group, the group becomes invisible to me.', { tags: [ 'full-regression' ] }, async function() {
        const group = await createTestGroup('Hidden Group', 'hidden', [ user3 ])
        const { page } = await openAs('user3')

        assert.equal(await isInYourGroups(page, group), true, `Expected the group in User3's groups.`)

        await groupLib.openGroup(page, group)
        await groupLib.leaveGroup(page)

        // It's gone from User3's groups, and its page is the 404.
        assert.equal(await isInYourGroups(page, group), false, `Expected the group gone from User3's groups.`)

        await groupLib.openGroup(page, group)
        assert.equal(await groupLib.getGroupNotFoundError(page).isVisible(), true, `Expected the 404 for the group.`)
        assert.equal(await groupLib.getGroupTitle(page).count(), 0)
    })

    it('As an invited user, I can decline an invitation.', { tags: [ 'full-regression' ] }, async function() {
        const group = await createTestGroup('Public Group', 'open', [])
        await inviteToGroup(user1.session, group.id, user8.user.id)
        const { page } = await openAs('user8')

        assert.equal(await isInYourGroups(page, group), true, `Expected the group User8's been invited to in their groups.`)

        // Rejected, the group offers to join instead...
        await groupLib.openGroup(page, group)
        await groupLib.rejectInvitation(page)
        await groupLib.getMembershipButton(page, 'Join').waitFor()
        assert.deepEqual(await groupLib.getMembershipButtonNames(page), [ 'Join' ])

        // ...and it's gone from User8's groups.
        assert.equal(await isInYourGroups(page, group), false, `Expected the group gone from User8's groups.`)
    })

    it('As a user, I can cancel my request to join a group.', { tags: [ 'full-regression' ] }, async function() {
        const group = await createTestGroup('Request Group', 'private', [])
        await requestToJoinGroup(user7.session, group.id, user7.user.id)
        const requester = await openAs('user7')
        const moderator = await openAs('user2')

        // Cancelled, the group offers to ask again.
        await groupLib.openGroup(requester.page, group)
        await groupLib.cancelMembershipRequest(requester.page)
        await groupLib.getMembershipButton(requester.page, 'Request').waitFor()
        assert.deepEqual(await groupLib.getMembershipButtonNames(requester.page), [ 'Request' ])

        // User2 doesn't have it in the group's Requests.
        await groupLib.openGroup(moderator.page, group)
        await groupMemberLib.openMemberList(moderator.page, 'Requests')
        assert.equal(await groupMemberLib.getMemberBadge(moderator.page, user7.fixture).count(), 0, `Expected User7's request gone.`)
        assert.deepEqual(await groupMemberLib.getMemberUsernames(moderator.page), [])
    })

    it('As a parent group member, leaving the parent group ends my access to its open subgroups.', { tags: [ 'full-regression' ] }, async function() {
        const parent = await createTestGroup('Private Group', 'private', [ user6 ])
        const subgroup = await createTestGroup('Private - Open Group', 'private-open', [], parent)
        const { page } = await openAs('user6')

        // A member of the parent, User6 sees the subgroup's posts.
        await groupLib.openGroup(page, subgroup)
        await postLib.waitForPostList(page)
        assert.equal(await postLib.getPostById(page, posts[subgroup.id].id).count(), 1, `Expected the subgroup's post.`)

        await groupLib.openGroup(page, parent)
        await groupLib.leaveGroup(page)

        // Once they've left it, they don't.
        await groupLib.openGroup(page, subgroup)
        await groupLib.getPrivateContentMessage(page).waitFor()
        assert.equal(await postLib.getPostById(page, posts[subgroup.id].id).count(), 0)
        assert.equal(await page.getByText(posts[subgroup.id].content).count(), 0)
    })

    it('As a member, leaving a group I can no longer see ends my subscriptions to its posts.', { tags: [ 'full-regression' ] }, async function() {
        const group = await createTestGroup('Subscription Group', 'hidden', [ user3, user6 ])
        const post = posts[group.id]
        const author = await openAs('user1')
        const leaver = await openAs('user3')
        const commenter = await openAs('user6')

        /**
         * The notification a subscriber to the group's post gets of
         * `comment`.
         *
         * @param {Page} page The subscriber's.
         * @param {string} comment
         *
         * @returns {Locator}
         */
        const getSubscriberNotification = function(page, comment) {
            return getNotifications(page, commentLib.subscriberNotificationText({
                commenter: user6.fixture.name, comment: comment, post: post.content
            }))
        }

        // User3's comment subscribes them to the post: they're told of
        // User6's. (Notifications quote a comment's first 20 characters, so
        // each starts with a short uniqueText().)
        await addComment(user3.session, post.id, postLib.uniqueText('Subscribe'))
        const before = await addComment(user6.session, post.id, postLib.uniqueText('Before'))
        await waitForNotification(leaver.page, getSubscriberNotification(leaver.page, before.content))

        // User3 leaves.
        await groupLib.openGroup(leaver.page, group)
        await groupLib.leaveGroup(leaver.page)

        // User6 comments again. User1, the post's author, is told...
        const text = postLib.uniqueText('After')
        await openPage(commenter.page, `/group/${group.slug}/${post.id}`)
        await postLib.waitForPermalinkPage(commenter.page)
        await commentLib.commentOn(postLib.getPostById(commenter.page, post.id), text)

        const authorNotificationLocator = getNotifications(author.page, commentLib.authorNotificationText({
            commenter: user6.fixture.name, comment: text, post: post.content
        }))
        await waitForNotification(author.page, authorNotificationLocator)
        assert.equal(await authorNotificationLocator.count(), 1, `Expected User1 to be told of the comment.`)

        // ...and User3 isn't. The worker sends all of a comment's
        // notifications together, so with User1's here, User3's would be too.
        await openNotifications(leaver.page)
        assert.equal(await getSubscriberNotification(leaver.page, before.content).count(), 1, `Expected User3's earlier notification.`)
        assert.equal(await getSubscriberNotification(leaver.page, text).count(), 0, `Expected User3 not to be told of the comment.`)
    })
})
