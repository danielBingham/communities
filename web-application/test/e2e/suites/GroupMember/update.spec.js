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
 * Update GroupMember: documentation/testing/test-cases/GroupMember/update/
 *
 * Every case the integration tests don't cover. They cover who may change
 * whose status and role, and to what, at the API (GroupMemberController/
 * patchGroupMember.spec.js); these check the member lists offer what the API
 * allows, and that what they do shows. Each test changes the members of a
 * group of its own, made through the API with User1 as its admin and User2
 * as its moderator.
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
    inviteToGroup,
    requestToJoinGroup,
    setGroupMemberRole,
    setGroupMemberStatus
} = require('../../../lib/groups')
const { createGroupPost } = require('../../../lib/posts')

const { startBrowser, stopBrowser, openAs, cleanUp } = require('../../lib/browser')
const { checkSuite } = require('../../lib/suites')
const { openPage, getNotifications, waitForNotification } = require('../../lib/app')
const groupLib = require('../../lib/groups')
const groupMemberLib = require('../../lib/groupMembers')
const postLib = require('../../lib/posts')

describe('Update GroupMember', function() {

    // API sessions, for setting up and cleaning up.
    let user1 = null
    let user2 = null
    let user3 = null
    let user5 = null
    let user6 = null
    let user7 = null
    let user8 = null
    let user9 = null

    // The groups the tests make, to delete when the file is done. Deleting a
    // group deletes its posts and members.
    const groups = []

    // A post of User1's in each group, by the group's id.
    const posts = {}

    before(async function() {
        await startBrowser()

        await createSuiteUsers({
            'user1': { name: 'Test User1' },
            'user2': { name: 'Test User2' },
            'user3': { name: 'Test User3' },
            'user5': { name: 'Test User5' },
            'user6': { name: 'Test User6' },
            'user7': { name: 'Test User7' },
            'user8': { name: 'Test User8' },
            'user9': { name: 'Test User9' }
        })

        user1 = await loginAs('user1')
        user2 = await loginAs('user2')
        user3 = await loginAs('user3')
        user5 = await loginAs('user5')
        user6 = await loginAs('user6')
        user7 = await loginAs('user7')
        user8 = await loginAs('user8')
        user9 = await loginAs('user9')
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
     * `members` as its plain members, and a post of User1's in it.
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

        posts[group.id] = await createGroupPost(user1.session, user1.user.id, group.id, type, {
            content: postLib.uniqueText(`A post in the ${label}`)
        })
        return group
    }

    /**
     * Open one of `group`'s member lists, from its page, as a person does.
     *
     * @param {Page} page
     * @param {Group} group
     * @param {string} [name] The list's link: 'Members', the default,
     * 'Requests', 'Banned Users', ...
     *
     * @returns {Promise<void>}
     */
    const openMembers = async function(page, group, name = 'Members') {
        await groupLib.openGroup(page, group)
        await groupMemberLib.openMemberList(page, name)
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
     * Assert that `fixture` is a confirmed member of `group` on a fresh copy
     * of its list of members, with `role` on their badge.
     *
     * @param {Page} page
     * @param {Group} group
     * @param {Object} fixture The member, as getFixture() gives them.
     * @param {string|null} role 'Admin', 'Moderator', or null for a plain
     * member.
     *
     * @returns {Promise<void>}
     */
    const assertMember = async function(page, group, fixture, role) {
        await openMembers(page, group)
        const badgeLocator = groupMemberLib.getMemberBadge(page, fixture)
        assert.equal(await badgeLocator.count(), 1, `Expected ${fixture.name} among the members.`)
        assert.equal(await groupMemberLib.getMemberStatus(badgeLocator).count(), 0, `Expected ${fixture.name} to be a confirmed member.`)
        if ( role === null ) {
            assert.equal(await groupMemberLib.getMemberRole(badgeLocator).count(), 0, `Expected ${fixture.name} to have no role.`)
        } else {
            assert.equal(await groupMemberLib.getMemberRole(badgeLocator).innerText(), role)
        }
    }

    it('As a group moderator, I can accept a membership request.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const group = await createTestGroup('Private Group', 'private', [])
        const requester = await openAs('user7')
        const moderator = await openAs('user2')

        await groupLib.openGroup(requester.page, group)
        await groupLib.requestMembership(requester.page)

        // User2 accepts it, from the group's Requests.
        await openMembers(moderator.page, group, 'Requests')
        const badgeLocator = groupMemberLib.getMemberBadge(moderator.page, user7.fixture)
        assert.equal(await groupMemberLib.getMemberStatus(badgeLocator).innerText(), 'Requested')
        await groupMemberLib.takeMemberAction(badgeLocator, 'Accept Request')
        assert.equal(await groupMemberLib.getMemberStatus(badgeLocator).count(), 0, `Expected User7's badge to stop saying 'Requested'.`)

        // User7's a member now, and not in the Requests any more.
        await assertMember(moderator.page, group, user7.fixture, null)
        await openMembers(moderator.page, group, 'Requests')
        assert.deepEqual(await groupMemberLib.getMemberUsernames(moderator.page), [])

        // User7 sees the group's posts.
        await groupLib.openGroup(requester.page, group)
        await assertShowsPost(requester.page, group)
    })

    it('As a group moderator, I can ban a member.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const group = await createTestGroup('Public Group', 'open', [ user3 ])
        const moderator = await openAs('user2')
        const member = await openAs('user3')

        await openMembers(moderator.page, group)
        const badgeLocator = groupMemberLib.getMemberBadge(moderator.page, user3.fixture)
        await groupMemberLib.takeMemberAction(badgeLocator, 'Ban Member')

        // User3's badge says they're banned, and they're in the Banned Users.
        assert.equal(await groupMemberLib.getMemberStatus(badgeLocator).innerText(), 'Banned')
        await openMembers(moderator.page, group, 'Banned Users')
        assert.deepEqual(await groupMemberLib.getMemberUsernames(moderator.page), [ user3.fixture.username ])

        // The group is gone, for User3.
        await groupLib.openGroup(member.page, group)
        assert.equal(await groupLib.getGroupNotFoundError(member.page).isVisible(), true, `Expected the 404 for the group.`)
        assert.equal(await groupLib.getGroupTitle(member.page).count(), 0)
        assert.equal(await member.page.getByText(posts[group.id].content).count(), 0)
    })

    it('As a group admin, I can promote a member.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const group = await createTestGroup('Public Group', 'open', [ user3 ])
        const { page } = await openAs('user1')

        await openMembers(page, group)
        const badgeLocator = groupMemberLib.getMemberBadge(page, user3.fixture)
        assert.equal(await groupMemberLib.getMemberRole(badgeLocator).count(), 0, `Expected User3 to start a plain member.`)

        // To moderator...
        await groupMemberLib.takeMemberAction(badgeLocator, 'Promote to Moderator')
        assert.equal(await groupMemberLib.getMemberRole(badgeLocator).innerText(), 'Moderator')
        await assertMember(page, group, user3.fixture, 'Moderator')

        // ...and on to admin.
        await groupMemberLib.takeMemberAction(badgeLocator, 'Promote to Admin')
        assert.equal(await groupMemberLib.getMemberRole(badgeLocator).innerText(), 'Admin')
        await assertMember(page, group, user3.fixture, 'Admin')
    })

    it('As an invited user, I can accept my invitation.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const group = await createTestGroup('Public Group', 'open', [])
        await inviteToGroup(user2.session, group.id, user8.user.id)
        const invited = await openAs('user8')
        const admin = await openAs('user1')

        // User8 opens the group they're invited to, from their groups, and
        // accepts.
        await openPage(invited.page, '/groups')
        await groupLib.waitForGroupList(invited.page)
        await groupLib.getGroupBadge(invited.page, group).getByRole('link', { name: group.title, exact: true }).click()
        await invited.page.waitForURL((url) => url.pathname === `/group/${group.slug}`)
        await groupLib.waitForGroupPage(invited.page)
        await groupLib.acceptInvitation(invited.page)

        // They're a member: the group offers them no membership buttons, but
        // offers to let them leave.
        await groupLib.getMoreButton(invited.page).waitFor()
        assert.deepEqual(await groupLib.getMembershipButtonNames(invited.page), [])
        await groupLib.openMoreMenu(invited.page)
        assert.equal(await groupLib.getMoreMenuItems(invited.page).getByRole('button', { name: 'Leave', exact: true }).count(), 1, `Expected to be offered "Leave".`)

        await assertMember(admin.page, group, user8.fixture, null)
    })

    it('As a group moderator, the members interface only offers actions I am allowed to take.', { tags: [ 'full-regression' ] }, async function() {
        const group = await createTestGroup('Public Group', 'open', [ user3 ])
        const { page } = await openAs('user2')

        await openMembers(page, group)

        // On a plain member: ban and remove, and no promotions.
        const memberActions = await groupMemberLib.getMemberActions(groupMemberLib.getMemberBadge(page, user3.fixture))
        assert.deepEqual(memberActions, [ 'Ban Member', 'Remove Member' ])

        // On an admin: no actions at all.
        const adminLocator = groupMemberLib.getMemberBadge(page, user1.fixture)
        assert.equal(await adminLocator.count(), 1, `Expected User1 among the members.`)
        assert.equal(await groupMemberLib.getMemberMenuButton(adminLocator).count(), 0, `Expected no actions on the admin.`)
    })

    it('As a group admin, banning a member is confirmed before it takes effect.', { tags: [ 'full-regression' ] }, async function() {
        const group = await createTestGroup('Public Group', 'open', [ user3 ])
        const { page } = await openAs('user1')

        await openMembers(page, group)
        const badgeLocator = groupMemberLib.getMemberBadge(page, user3.fixture)
        const questionLocator = groupMemberLib.getMemberActionDialog(badgeLocator)

        // It asks. Cancel: User3 isn't banned.
        await groupMemberLib.chooseMemberAction(badgeLocator, 'Ban Member')
        await questionLocator.waitFor()
        assert.equal((await questionLocator.innerText()).includes(`Are you sure you want to ban ${user3.fixture.name}?`), true,
            `Expected to be asked whether to ban User3: "${await questionLocator.innerText()}"`)
        await questionLocator.getByRole('button', { name: 'Cancel', exact: true }).click()
        await questionLocator.waitFor({ state: 'detached' })
        assert.equal(await groupMemberLib.getMemberStatus(badgeLocator).count(), 0, `Expected User3 not to be banned.`)

        await assertMember(page, group, user3.fixture, null)
        await openMembers(page, group, 'Banned Users')
        assert.deepEqual(await groupMemberLib.getMemberUsernames(page), [])
    })

    describe('Notifications', function() {

        it(`As a user, I'm notified when my request to join a group is accepted.`, { tags: [ 'full-regression' ] }, async function() {
            const group = await createTestGroup('Request Group', 'private', [])
            await requestToJoinGroup(user7.session, group.id, user7.user.id)
            const admin = await openAs('user1')
            const requester = await openAs('user7')

            await openMembers(admin.page, group, 'Requests')
            await groupMemberLib.takeMemberAction(groupMemberLib.getMemberBadge(admin.page, user7.fixture), 'Accept Request')

            // User7 is told, and the notification opens the group, whose posts
            // they can see now.
            const notificationLocator = getNotifications(requester.page, `Your request to join group "${group.title}" has been accepted.`)
            await waitForNotification(requester.page, notificationLocator)
            assert.equal(await notificationLocator.count(), 1, `Expected one notification of the acceptance.`)
            await notificationLocator.click()
            await requester.page.waitForURL((url) => url.pathname === `/group/${group.slug}`)
            await groupLib.waitForGroupPage(requester.page)
            assert.equal(await groupLib.getGroupTitle(requester.page).innerText(), group.title)
            await assertShowsPost(requester.page, group)
        })

        it(`As a member, I'm notified when I'm promoted to moderator, and then to admin.`, { tags: [ 'full-regression' ] }, async function() {
            const group = await createTestGroup('Public Group', 'open', [ user6 ])
            const admin = await openAs('user1')
            const member = await openAs('user6')

            /**
             * Get User6's notification that they've been promoted to `role`.
             *
             * @param {string} role 'moderator' or 'admin'.
             *
             * @returns {Locator}
             */
            const getPromotion = function(role) {
                return getNotifications(member.page, `You have been promoted to "${role}" of group "${group.title}".`)
            }

            // To moderator: User6 is told.
            await openMembers(admin.page, group)
            const badgeLocator = groupMemberLib.getMemberBadge(admin.page, user6.fixture)
            await groupMemberLib.takeMemberAction(badgeLocator, 'Promote to Moderator')
            await waitForNotification(member.page, getPromotion('moderator'))
            assert.equal(await getPromotion('moderator').count(), 1, `Expected one notification of the promotion to moderator.`)

            // To admin: User1 is warned there's no undoing it, and User6 is
            // told.
            const questionLocator = groupMemberLib.getMemberActionDialog(badgeLocator)
            await groupMemberLib.chooseMemberAction(badgeLocator, 'Promote to Admin')
            await questionLocator.waitFor()
            assert.equal((await questionLocator.innerText()).includes(`You won't be able to undo this.`), true,
                `Expected to be warned it can't be undone: "${await questionLocator.innerText()}"`)
            const promoted = groupLib.waitForMembershipChange(admin.page, 'PATCH')
            await questionLocator.getByRole('button', { name: 'Yes', exact: true }).click()
            await promoted

            await waitForNotification(member.page, getPromotion('admin'))
            assert.equal(await getPromotion('admin').count(), 1, `Expected one notification of the promotion to admin.`)
        })
    })

    describe('Unbanning and demoting', function() {

        it('As a group moderator, I can lift a ban from the banned list.', { tags: [ 'full-regression' ] }, async function() {
            const group = await createTestGroup('Public Group', 'open', [ user9 ])
            await setGroupMemberStatus(user1.session, group.id, user9.user.id, 'banned')
            const moderator = await openAs('user2')
            const banned = await openAs('user9')

            // Before: the group is gone, for User9.
            await groupLib.openGroup(banned.page, group)
            assert.equal(await groupLib.getGroupNotFoundError(banned.page).isVisible(), true, `Expected the 404 for the group.`)

            // User2 is asked, and lifts it.
            await openMembers(moderator.page, group, 'Banned Users')
            const badgeLocator = groupMemberLib.getMemberBadge(moderator.page, user9.fixture)
            const questionLocator = groupMemberLib.getMemberActionDialog(badgeLocator)
            await groupMemberLib.chooseMemberAction(badgeLocator, 'Unban Member')
            await questionLocator.waitFor()
            assert.equal((await questionLocator.innerText()).includes(`Are you sure you want to unban ${user9.fixture.name}?`), true,
                `Expected to be asked whether to unban User9: "${await questionLocator.innerText()}"`)
            const unbanned = groupLib.waitForMembershipChange(moderator.page, 'PATCH')
            await questionLocator.getByRole('button', { name: 'Yes', exact: true }).click()
            await unbanned

            // User9's out of the Banned Users, and back in the members.
            await openMembers(moderator.page, group, 'Banned Users')
            assert.deepEqual(await groupMemberLib.getMemberUsernames(moderator.page), [])
            await assertMember(moderator.page, group, user9.fixture, null)

            // The group, and its posts, are back for User9.
            await groupLib.openGroup(banned.page, group)
            assert.equal(await groupLib.getGroupNotFoundError(banned.page).count(), 0, `Expected the group to be visible.`)
            assert.equal(await groupLib.getGroupTitle(banned.page).innerText(), group.title)
            await assertShowsPost(banned.page, group)
        })

        it('As a group admin, I can demote a moderator.', { tags: [ 'full-regression' ] }, async function() {
            const group = await createTestGroup('Public Group', 'open', [])
            const admin = await openAs('user1')
            const moderator = await openAs('user2')

            /**
             * Open the group, as User2, and get the items in its "More"
             * menu.
             *
             * @returns {Promise<string[]>}
             */
            const getMoreItems = async function() {
                await groupLib.openGroup(moderator.page, group)
                await groupLib.openMoreMenu(moderator.page)
                return (await groupLib.getMoreMenuItems(moderator.page).allInnerTexts()).map((item) => item.trim())
            }

            // Before: User2 moderates the group.
            assert.equal((await getMoreItems()).includes('Moderation'), true, `Expected User2 to be offered "Moderation".`)

            // User1 demotes them.
            await openMembers(admin.page, group)
            const badgeLocator = groupMemberLib.getMemberBadge(admin.page, user2.fixture)
            assert.equal(await groupMemberLib.getMemberRole(badgeLocator).innerText(), 'Moderator')
            await groupMemberLib.takeMemberAction(badgeLocator, 'Demote to Member')
            assert.equal(await groupMemberLib.getMemberRole(badgeLocator).count(), 0, `Expected User2's role to go.`)
            await assertMember(admin.page, group, user2.fixture, null)

            // User2 doesn't any more.
            assert.equal((await getMoreItems()).includes('Moderation'), false, `Expected User2 not to be offered "Moderation".`)
        })

        it('As a group moderator, I can resign as moderator.', { tags: [ 'full-regression' ] }, async function() {
            const group = await createTestGroup('Public Group', 'open', [ user5 ])
            await setGroupMemberRole(user1.session, group.id, user5.user.id, 'moderator')
            const { page } = await openAs('user5')

            await openMembers(page, group)
            const badgeLocator = groupMemberLib.getMemberBadge(page, user5.fixture)
            assert.equal(await groupMemberLib.getMemberRole(badgeLocator).innerText(), 'Moderator')

            await groupMemberLib.takeMemberAction(badgeLocator, 'Resign Moderator')
            assert.equal(await groupMemberLib.getMemberRole(badgeLocator).count(), 0, `Expected User5's role to go.`)
            await assertMember(page, group, user5.fixture, null)
        })
    })
})
