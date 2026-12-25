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
 * Query GroupMember: documentation/testing/test-cases/GroupMember/query/
 *
 * Every case the integration tests don't cover. They cover which members
 * each kind of user may list, and paging through them, at the API
 * (GroupMemberController/getGroupMembers/); these check the member lists
 * show what the API allows. The groups and their members are set up through
 * the API.
 *
 * A list shows 20 members to a page, more than the suite has, so paging
 * through a list longer than a page is left to a person (see the Smoke Test's
 * case).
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
const { blockUser, clearRelationship } = require('../../../lib/relationships')

const { startBrowser, stopBrowser, openAs, cleanUp } = require('../../lib/browser')
const { checkSuite } = require('../../lib/suites')
const groupLib = require('../../lib/groups')
const groupMemberLib = require('../../lib/groupMembers')

describe('Query GroupMember', function() {

    // API sessions, for setting up and cleaning up.
    let user1 = null
    let user2 = null
    let user3 = null
    let user6 = null
    let user7 = null
    let user8 = null
    let user9 = null
    let userPrivacy = null

    // The groups, made through the API by User1, their admin. User2 is a
    // moderator of each, and User3 a member of each.
    //
    // The Public Group's other members are User6 and the Privacy user, whose
    // name is the only one a search for 'Privacy' finds: the others' names
    // are all 'Test User' and a number, so a search for one finds the others
    // too.
    //
    // User8 has been invited to the Private Group, User7 has asked to join
    // it, and User9 has been banned from it.
    let publicGroup = null
    let privateGroup = null

    before(async function() {
        await startBrowser()

        await createSuiteUsers({
            'user1': { name: 'Test User1' },
            'user2': { name: 'Test User2' },
            'user3': { name: 'Test User3' },
            'user6': { name: 'Test User6' },
            'user7': { name: 'Test User7' },
            'user8': { name: 'Test User8' },
            'user9': { name: 'Test User9' },
            'user-privacy': { name: 'Test User Privacy' }
        })

        user1 = await loginAs('user1')
        user2 = await loginAs('user2')
        user3 = await loginAs('user3')
        user6 = await loginAs('user6')
        user7 = await loginAs('user7')
        user8 = await loginAs('user8')
        user9 = await loginAs('user9')
        userPrivacy = await loginAs('user-privacy')

        const tag = groupLib.uniqueTag()
        const groups = []
        for (const [ label, type ] of [ [ 'Public Group', 'open' ], [ 'Private Group', 'private' ] ]) {
            const title = `${label} ${tag}`
            const group = await createGroup(user1.session, {
                type: type,
                title: title,
                slug: title.toLowerCase().replaceAll(' ', '-')
            })
            await addConfirmedMember(user1.session, user2.session, group.id, user2.user.id)
            await setGroupMemberRole(user1.session, group.id, user2.user.id, 'moderator')
            await addConfirmedMember(user1.session, user3.session, group.id, user3.user.id)
            groups.push(group)
        }
        ;[ publicGroup, privateGroup ] = groups

        await addConfirmedMember(user1.session, user6.session, publicGroup.id, user6.user.id)
        await addConfirmedMember(user1.session, userPrivacy.session, publicGroup.id, userPrivacy.user.id)

        await inviteToGroup(user1.session, privateGroup.id, user8.user.id)
        await requestToJoinGroup(user7.session, privateGroup.id, user7.user.id)
        await addConfirmedMember(user1.session, user9.session, privateGroup.id, user9.user.id)
        await setGroupMemberStatus(user1.session, privateGroup.id, user9.user.id, 'banned')
    })

    afterEach(async function(t) {
        await cleanUp(t)
        checkSuite(t)
    })

    after(async function() {
        await stopBrowser()

        // Deleting a group deletes its members.
        if ( user1 ) {
            for (const group of [ publicGroup, privateGroup ]) {
                if ( group ) await deleteGroup(user1.session, group.id)
            }
        }
        await deleteSuiteUsers()
    })

    /**
     * Get the usernames of `users`, sorted, to compare with what a list
     * shows, sorted the same way.
     *
     * @param {Object[]} users As loginAs() returns them.
     *
     * @returns {string[]}
     */
    const usernamesOf = function(users) {
        return users.map((user) => user.fixture.username).sort()
    }

    /**
     * Get the usernames of the members the list on the page shows, sorted.
     *
     * @param {Page} page
     *
     * @returns {Promise<string[]>}
     */
    const getListed = async function(page) {
        return (await groupMemberLib.getMemberUsernames(page)).sort()
    }

    it('As a member, I can browse the member lists of a group.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const { page } = await openAs('user3')

        // Members: everyone in the group, counted in the header.
        await groupLib.openGroup(page, publicGroup)
        await groupMemberLib.openMemberList(page, 'Members')
        assert.deepEqual(await getListed(page), usernamesOf([ user1, user2, user3, user6, userPrivacy ]))
        assert.match(await groupMemberLib.getMemberListCount(page, 'Members').innerText(), /^1 to 5\s*of 5 Members$/)

        // Administrators: its admin and its moderator, labelled as such.
        await groupMemberLib.openMemberList(page, 'Administrators')
        assert.deepEqual(await getListed(page), usernamesOf([ user1, user2 ]))
        assert.equal(await groupMemberLib.getMemberRole(groupMemberLib.getMemberBadge(page, user1.fixture)).innerText(), 'Admin')
        assert.equal(await groupMemberLib.getMemberRole(groupMemberLib.getMemberBadge(page, user2.fixture)).innerText(), 'Moderator')
    })

    it('As a group moderator, I can browse the pending and banned lists.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const { page } = await openAs('user2')

        /**
         * Open the Private Group's list `name`, and assert it shows `user`
         * alone, with `status` on their badge.
         *
         * @param {string} name The list's link.
         * @param {Object} user As loginAs() returns them.
         * @param {string} status 'Invited', 'Requested' or 'Banned'.
         *
         * @returns {Promise<void>}
         */
        const assertLists = async function(name, user, status) {
            await groupMemberLib.openMemberList(page, name)
            assert.deepEqual(await getListed(page), usernamesOf([ user ]), `Expected ${user.fixture.name} alone in ${name}.`)
            assert.equal(await groupMemberLib.getMemberStatus(groupMemberLib.getMemberBadge(page, user.fixture)).innerText(), status)
        }

        await groupLib.openGroup(page, privateGroup)
        await assertLists('Invitations', user8, 'Invited')
        await assertLists('Requests', user7, 'Requested')
        await assertLists('Banned Users', user9, 'Banned')
    })

    it('As a user, I can filter a member list using the Search control.', { tags: [ 'full-regression' ] }, async function() {
        const { page } = await openAs('user3')
        const everyone = usernamesOf([ user1, user2, user3, user6, userPrivacy ])

        await groupLib.openGroup(page, publicGroup)
        await groupMemberLib.openMemberList(page, 'Members')
        assert.deepEqual(await getListed(page), everyone)

        // Part of a member's name: the list has that member, and not the
        // others.
        await groupMemberLib.searchMembers(page, 'Members', 'Privacy')
        assert.deepEqual(await getListed(page), usernamesOf([ userPrivacy ]))
        assert.match(await groupMemberLib.getMemberListCount(page, 'Members').innerText(), /^1 to 1\s*of 1 Members$/)

        // Cleared, the whole list is back.
        await groupMemberLib.clearMemberSearch(page, 'Members')
        assert.equal(await groupMemberLib.getMemberSearchBox(page, 'Members').inputValue(), '')
        assert.deepEqual(await getListed(page), everyone)
    })

    describe('Blocks', function() {

        /**
         * Have `blocker` block `target`, through the API, then open the
         * Public Group's members as `viewer`, and get who it lists. The block
         * is lifted after, whatever happens.
         *
         * @param {Object} blocker As loginAs() returns them.
         * @param {Object} target As loginAs() returns them.
         * @param {string} viewer The fixture key of who opens the list.
         *
         * @returns {Promise<string[]>} The usernames listed, sorted.
         */
        const listWithBlock = async function(blocker, target, viewer) {
            const { page } = await openAs(viewer)

            await blockUser(blocker.session, blocker.user.id, target.user.id)
            try {
                await groupLib.openGroup(page, publicGroup)
                await groupMemberLib.openMemberList(page, 'Members')
                return await getListed(page)
            } finally {
                await clearRelationship(blocker.session, blocker.user.id, target.session, target.user.id)
            }
        }

        it(`As a member, I don't see members who have blocked me in the member list.`, { tags: [ 'full-regression' ] }, async function() {
            // User3 blocks User6: User6 doesn't see User3.
            const listed = await listWithBlock(user3, user6, 'user6')
            assert.deepEqual(listed, usernamesOf([ user1, user2, user6, userPrivacy ]))
        })

        it(`As a member, I don't see members I have blocked in the member list.`, { tags: [ 'full-regression' ] }, async function() {
            // User3 blocks User6: User3 doesn't see User6.
            const listed = await listWithBlock(user3, user6, 'user3')
            assert.deepEqual(listed, usernamesOf([ user1, user2, user3, userPrivacy ]))
        })

        it(`As a group moderator, I still see members who have blocked me in the member list.`, { tags: [ 'full-regression' ] }, async function() {
            // User3 blocks User2, the group's moderator: User2 still sees
            // everyone, User3 included.
            const listed = await listWithBlock(user3, user2, 'user2')
            assert.deepEqual(listed, usernamesOf([ user1, user2, user3, user6, userPrivacy ]))
        })
    })
})
