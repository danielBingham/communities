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
 * Create GroupMember: documentation/testing/test-cases/GroupMember/create/
 *
 * Every case the integration tests don't cover, but for inviting people by
 * email, which needs an inbox. The integration tests cover who may join, ask
 * to join or invite, to each kind of group, and the statuses and roles they
 * may ask for, at the API (GroupMemberController/postGroupMembers.spec.js);
 * these check the group's page offers what the API allows, and that what it
 * does shows. Each test joins, asks to join or invites to groups of its own,
 * made through the API with User1 as their admin and User2 as their
 * moderator.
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
    setGroupMemberRole
} = require('../../../lib/groups')
const { createGroupPost } = require('../../../lib/posts')
const { makeFriends } = require('../../../lib/relationships')

const { startBrowser, stopBrowser, openAs, cleanUp } = require('../../lib/browser')
const { checkSuite } = require('../../lib/suites')
const { getNotifications, waitForNotification } = require('../../lib/app')
const groupLib = require('../../lib/groups')
const groupMemberLib = require('../../lib/groupMembers')
const postLib = require('../../lib/posts')

describe('Create GroupMember', function() {

    // API sessions, for setting up and cleaning up.
    let user1 = null
    let user2 = null
    let user3 = null
    let user4 = null
    let user7 = null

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
            'user4': { name: 'Test User4' },
            'user7': { name: 'Test User7' }
        })

        user1 = await loginAs('user1')
        user2 = await loginAs('user2')
        user3 = await loginAs('user3')
        user4 = await loginAs('user4')
        user7 = await loginAs('user7')

        // User2 has two friends: User7, who is in none of the tests' groups
        // until they join, and User3, who is in some. User4 isn't their
        // friend.
        await makeFriends(user2.session, user2.user.id, user7.session, user7.user.id)
        await makeFriends(user2.session, user2.user.id, user3.session, user3.user.id)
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
     * and a post of User1's in it.
     *
     * @param {string} label What the case calls it: 'Public Group', ...
     * @param {string} type 'open', 'private' or 'hidden'.
     * @param {Group} [parent] For a subgroup, its parent.
     *
     * @returns {Promise<Group>}
     */
    const createTestGroup = async function(label, type, parent) {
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

        posts[group.id] = await createGroupPost(user1.session, user1.user.id, group.id, type === 'open' ? 'open' : 'private', {
            content: postLib.uniqueText(`A post in the ${label}`)
        })
        return group
    }

    /**
     * Assert that the group page open on `page` shows the group's post, on
     * its feed.
     *
     * @param {Page} page
     * @param {Group} group
     *
     * @returns {Promise<void>}
     */
    const assertShowsPost = async function(page, group) {
        await postLib.waitForPostList(page)
        const postLocator = postLib.getPostById(page, posts[group.id].id)
        assert.equal(await postLocator.count(), 1, `Expected the post on ${group.title}'s feed.`)
        assert.equal(await postLib.getPostContent(postLocator).innerText(), posts[group.id].content)
    }

    /**
     * Assert that the group page open on `page` says its content is private,
     * and shows nothing of its post.
     *
     * @param {Page} page
     * @param {Group} group
     *
     * @returns {Promise<void>}
     */
    const assertHidesPost = async function(page, group) {
        await groupLib.getPrivateContentMessage(page).waitFor()
        assert.equal(await postLib.getPostById(page, posts[group.id].id).count(), 0)
        assert.equal(await page.getByText(posts[group.id].content).count(), 0)
    }

    /**
     * Assert that the user whose window `page` is, on the group's page, is
     * one of its members: the group's menu offers them no membership buttons,
     * and offers to let them leave; and they're in its list of members, with
     * no status.
     *
     * @param {Page} page
     * @param {Object} fixture The user, as getFixture() gives them.
     *
     * @returns {Promise<void>}
     */
    const assertIsMember = async function(page, fixture) {
        assert.deepEqual(await groupLib.getMembershipButtonNames(page), [])
        await groupLib.openMoreMenu(page)
        assert.equal(await groupLib.getMoreMenuItems(page).getByRole('button', { name: 'Leave', exact: true }).count(), 1, `Expected to be offered "Leave".`)

        await groupMemberLib.openMemberList(page, 'Members')
        const badgeLocator = groupMemberLib.getMemberBadge(page, fixture)
        assert.equal(await badgeLocator.count(), 1, `Expected ${fixture.name} among the members.`)
        assert.equal(await groupMemberLib.getMemberStatus(badgeLocator).count(), 0, `Expected ${fixture.name} to be a confirmed member.`)
    }

    it('As a non-member, I can join a Public Group.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const group = await createTestGroup('Public Group', 'open')
        const { page } = await openAs('user7')

        await groupLib.openGroup(page, group)
        await groupLib.joinGroup(page)

        // A member straight away, who sees the group's posts.
        await assertIsMember(page, user7.fixture)
        await groupLib.followGroupLink(page, 'Feed')
        await page.waitForURL((url) => url.pathname === `/group/${group.slug}`)
        await assertShowsPost(page, group)
    })

    it('As a non-member, I can request membership of a Private Group.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const group = await createTestGroup('Private Group', 'private')
        const requester = await openAs('user7')
        const moderator = await openAs('user2')

        // User7 asks: the group offers to cancel the request instead, and its
        // posts stay private.
        await groupLib.openGroup(requester.page, group)
        await groupLib.requestMembership(requester.page)
        assert.deepEqual(await groupLib.getMembershipButtonNames(requester.page), [ 'Cancel' ])
        await assertHidesPost(requester.page, group)

        // On a fresh page, it's still pending.
        await groupLib.openGroup(requester.page, group)
        await groupLib.getMoreButton(requester.page).waitFor()
        assert.deepEqual(await groupLib.getMembershipButtonNames(requester.page), [ 'Cancel' ])
        await assertHidesPost(requester.page, group)

        // User2 has the request in the group's Requests.
        await groupLib.openGroup(moderator.page, group)
        await groupMemberLib.openMemberList(moderator.page, 'Requests')
        const badgeLocator = groupMemberLib.getMemberBadge(moderator.page, user7.fixture)
        assert.equal(await badgeLocator.count(), 1, `Expected User7's request in the group's Requests.`)
        assert.equal(await groupMemberLib.getMemberStatus(badgeLocator).innerText(), 'Requested')
    })

    it('As a group moderator, I can invite a friend to join.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const group = await createTestGroup('Hidden Group', 'hidden')
        const moderator = await openAs('user2')
        const invited = await openAs('user7')

        // User2 invites User7, from the group's members.
        await groupLib.openGroup(moderator.page, group)
        await groupMemberLib.openMemberList(moderator.page, 'Members')
        await groupMemberLib.openInvitePage(moderator.page)
        await groupMemberLib.inviteFriend(moderator.page, user7.fixture)

        // The invitation is pending, in the group's Invitations.
        await groupLib.openGroup(moderator.page, group)
        await groupMemberLib.openMemberList(moderator.page, 'Invitations')
        const badgeLocator = groupMemberLib.getMemberBadge(moderator.page, user7.fixture)
        assert.equal(await badgeLocator.count(), 1, `Expected User7's invitation in the group's Invitations.`)
        assert.equal(await groupMemberLib.getMemberStatus(badgeLocator).innerText(), 'Invited')

        // User7 is told, and the notification opens the group, which they
        // can see now, to accept.
        const notificationLocator = getNotifications(invited.page, `${user2.fixture.name} invited you to join group "${group.title}"`)
        await waitForNotification(invited.page, notificationLocator)
        assert.equal(await notificationLocator.count(), 1, `Expected one notification of the invitation.`)
        await notificationLocator.click()
        await invited.page.waitForURL((url) => url.pathname === `/group/${group.slug}`)
        await groupLib.waitForGroupPage(invited.page)
        assert.equal(await groupLib.getGroupTitle(invited.page).innerText(), group.title)

        // Accepted, they're a member, who sees its posts.
        await groupLib.acceptInvitation(invited.page)
        await assertShowsPost(invited.page, group)
        await assertIsMember(invited.page, user7.fixture)
    })

    describe('The join and invite interface', function() {

        it('As a non-member, the join control reflects the group type.', { tags: [ 'full-regression' ] }, async function() {
            const publicGroup = await createTestGroup('Public Group', 'open')
            const privateGroup = await createTestGroup('Private Group', 'private')
            const subgroup = await createTestGroup('Public - Public Group', 'open', publicGroup)
            const { page } = await openAs('user7')

            /**
             * Open `group`, and get the membership buttons its menu offers.
             *
             * @param {Group} group
             *
             * @returns {Promise<string[]>}
             */
            const getOffered = async function(group) {
                await groupLib.openGroup(page, group)
                await groupLib.getMoreButton(page).waitFor()
                return await groupLib.getMembershipButtonNames(page)
            }

            assert.deepEqual(await getOffered(publicGroup), [ 'Join' ])
            assert.deepEqual(await getOffered(privateGroup), [ 'Request' ])
            assert.deepEqual(await getOffered(subgroup), [ 'Join' ])
        })

        it('As a group moderator, the invite control only suggests users I may invite.', { tags: [ 'full-regression' ] }, async function() {
            const group = await createTestGroup('Public Group', 'open')
            await addConfirmedMember(user1.session, user3.session, group.id, user3.user.id)
            const { page } = await openAs('user2')

            await groupLib.openGroup(page, group)
            await groupMemberLib.openMemberList(page, 'Members')
            await groupMemberLib.openInvitePage(page)

            // Begin typing a name. Every fixture's starts 'Test User', so
            // the search finds all of them it's offered: of User2's friends,
            // User7, and not User3, who's a member; and not User4, who isn't
            // User2's friend.
            await groupMemberLib.searchFriends(page, 'Test User')
            assert.equal(await groupMemberLib.getFriendBadge(page, user7.fixture).count(), 1, `Expected User7 to be suggested.`)
            assert.equal(await groupMemberLib.getInviteButton(groupMemberLib.getFriendBadge(page, user7.fixture)).count(), 1, `Expected to be offered to invite User7.`)
            assert.equal(await groupMemberLib.getFriendBadge(page, user3.fixture).count(), 0, `Expected User3, a member, not to be suggested.`)
            assert.equal(await groupMemberLib.getFriendBadge(page, user4.fixture).count(), 0, `Expected User4, who isn't a friend, not to be suggested.`)
            assert.equal(await page.getByText(user4.fixture.name, { exact: true }).count(), 0)
        })
    })

    describe('Membership requests', function() {

        it(`As a group moderator, I'm notified when someone asks to join.`, { tags: [ 'full-regression' ] }, async function() {
            const group = await createTestGroup('Private Group', 'private')
            const requester = await openAs('user7')
            const moderator = await openAs('user2')

            await groupLib.openGroup(requester.page, group)
            await groupLib.requestMembership(requester.page)

            // User2 is told, and the notification opens the group's Requests,
            // with User7's in it.
            const notificationLocator = getNotifications(moderator.page, `${user7.fixture.name} asked to join group "${group.title}"`)
            await waitForNotification(moderator.page, notificationLocator)
            assert.equal(await notificationLocator.count(), 1, `Expected one notification of the request.`)

            const loaded = groupMemberLib.waitForMemberQuery(moderator.page)
            await notificationLocator.click()
            await moderator.page.waitForURL((url) => url.pathname === `/group/${group.slug}/members/requests`)
            await loaded
            await groupMemberLib.waitForMemberList(moderator.page, 'Requests')
            const badgeLocator = groupMemberLib.getMemberBadge(moderator.page, user7.fixture)
            assert.equal(await badgeLocator.count(), 1, `Expected User7's request in the group's Requests.`)
            assert.equal(await groupMemberLib.getMemberStatus(badgeLocator).innerText(), 'Requested')
        })
    })
})
