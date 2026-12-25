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
 * Read GroupMember: documentation/testing/test-cases/GroupMember/read/
 *
 * Every case the integration tests don't cover. They cover who may read each
 * kind of group's members, at the API (GroupMemberController/
 * getGroupMember.spec.js); these check the member lists show what the API
 * allows. The groups and their members are set up through the API.
 *
 * Each test is tagged with every suite it's in (see ../../lib/suites.js):
 * all of them 'full-regression', and the Smoke Test's cases 'smoke-test'
 * too.
 ******************************************************************************/

const { describe, it, before, after, afterEach } = require('node:test')
const assert = require('node:assert/strict')

const { loginAs } = require('../../../lib/authentication')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../lib/testUsers')
const { createGroup, deleteGroup, addConfirmedMember, setGroupMemberRole } = require('../../../lib/groups')

const { startBrowser, stopBrowser, openAs, cleanUp } = require('../../lib/browser')
const { checkSuite } = require('../../lib/suites')
const groupLib = require('../../lib/groups')
const groupMemberLib = require('../../lib/groupMembers')

describe('Read GroupMember', function() {

    // API sessions, for setting up and cleaning up.
    let user1 = null
    let user2 = null
    let user3 = null

    // The groups, made through the API by User1, their admin. User2 is a
    // moderator of each, User3 a member of each, and User7 a member of none.
    let publicGroup = null
    let privateGroup = null
    let hiddenGroup = null

    before(async function() {
        await startBrowser()

        await createSuiteUsers({
            'user1': { name: 'Test User1' },
            'user2': { name: 'Test User2' },
            'user3': { name: 'Test User3' },
            'user7': { name: 'Test User7' }
        })

        user1 = await loginAs('user1')
        user2 = await loginAs('user2')
        user3 = await loginAs('user3')

        const tag = groupLib.uniqueTag()
        const groups = []
        for (const [ label, type ] of [ [ 'Public Group', 'open' ], [ 'Private Group', 'private' ], [ 'Hidden Group', 'hidden' ] ]) {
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
        ;[ publicGroup, privateGroup, hiddenGroup ] = groups
    })

    afterEach(async function(t) {
        await cleanUp(t)
        checkSuite(t)
    })

    after(async function() {
        await stopBrowser()

        // Deleting a group deletes its members.
        if ( user1 ) {
            for (const group of [ publicGroup, privateGroup, hiddenGroup ]) {
                if ( group ) await deleteGroup(user1.session, group.id)
            }
        }
        await deleteSuiteUsers()
    })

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
     * Assert that the member list on `page` shows User1 as its admin, User2
     * as its moderator, and User3 as a plain member, with no role.
     *
     * @param {Page} page
     * @param {Group} group The group whose list it is.
     *
     * @returns {Promise<void>}
     */
    const assertShowsMembersWithRoles = async function(page, group) {
        const expected = [ [ user1, 'Admin' ], [ user2, 'Moderator' ], [ user3, null ] ]
        for (const [ member, role ] of expected) {
            const badgeLocator = groupMemberLib.getMemberBadge(page, member.fixture)
            assert.equal(await badgeLocator.count(), 1, `Expected ${member.fixture.name} in ${group.title}'s members.`)
            if ( role === null ) {
                assert.equal(await groupMemberLib.getMemberRole(badgeLocator).count(), 0, `Expected ${member.fixture.name} to have no role label.`)
            } else {
                assert.equal(await groupMemberLib.getMemberRole(badgeLocator).innerText(), role)
            }
        }
    }

    it('As a non-member, I can see the members of a Public Group but not of a Private or Hidden Group.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const { page } = await openAs('user7')

        // The Public Group's members.
        await openMembers(page, publicGroup)
        for (const member of [ user1, user2, user3 ]) {
            assert.equal(await groupMemberLib.getMemberBadge(page, member.fixture).count(), 1, `Expected ${member.fixture.name} in the Public Group's members.`)
        }

        // The Private Group's menu doesn't offer its members, and its
        // members page says they're private, and shows none of them.
        await groupLib.openGroup(page, privateGroup)
        assert.equal(await groupLib.getGroupTitle(page).innerText(), privateGroup.title)
        await groupLib.getMoreButton(page).waitFor()
        const menuLocator = groupLib.getGroupMenu(page)
        assert.equal(await menuLocator.getByRole('button', { name: 'Members', exact: true }).count(), 0, `Expected no Members submenu.`)
        assert.equal(await menuLocator.getByRole('link', { name: 'Members', exact: true }).count(), 0, `Expected no link to the Private Group's members.`)

        await groupLib.openGroup(page, privateGroup, 'members')
        await groupLib.getPrivateContentMessage(page).waitFor()
        assert.deepEqual(await groupMemberLib.getMemberUsernames(page), [])
        for (const member of [ user2, user3 ]) {
            assert.equal(await page.getByText(member.fixture.name, { exact: true }).count(), 0, `Expected ${member.fixture.name} not to be shown.`)
        }

        // The Hidden Group isn't there at all.
        await groupLib.openGroup(page, hiddenGroup, 'members')
        assert.equal(await groupLib.getGroupNotFoundError(page).isVisible(), true, `Expected the 404 for the Hidden Group.`)
        assert.deepEqual(await groupMemberLib.getMemberUsernames(page), [])
    })

    it('As a member, I can see the members of every group I belong to.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const { page } = await openAs('user3')

        for (const group of [ publicGroup, privateGroup, hiddenGroup ]) {
            await openMembers(page, group)
            await assertShowsMembersWithRoles(page, group)
        }
    })

    it(`As a user, the member list shows each member's role.`, { tags: [ 'full-regression' ] }, async function() {
        const { page } = await openAs('user3')

        await openMembers(page, publicGroup)
        await assertShowsMembersWithRoles(page, publicGroup)
    })

    it('As a user, clicking a member in the list takes me to their profile.', { tags: [ 'full-regression' ] }, async function() {
        const { page } = await openAs('user3')

        await openMembers(page, publicGroup)
        await groupMemberLib.getMemberLink(groupMemberLib.getMemberBadge(page, user1.fixture)).click()
        await page.waitForURL((url) => url.pathname === `/${user1.fixture.username}`)

        // The profile, found by its id, the user's: it's an article with no
        // name of its own.
        const profileLocator = page.locator(`article[id="${user1.user.id}"]`)
        await profileLocator.waitFor()
        assert.equal((await profileLocator.locator('.user-view__name').innerText()).trim(), user1.fixture.name)
        assert.equal((await profileLocator.getByRole('link', { name: `@${user1.fixture.username}`, exact: true }).count()), 1)
    })
})
