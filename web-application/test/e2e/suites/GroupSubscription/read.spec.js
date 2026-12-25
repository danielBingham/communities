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
 * Read GroupSubscription: documentation/testing/test-cases/GroupSubscription/read/
 *
 * The Smoke Test's cases, and the cases of when a member has a notification
 * setting for a group. The rest ask the API for the setting of someone the
 * group's page never offers one to, so they're for the integration tests.
 * Each test has a Public Group of its own, made through the API with User3
 * as its admin.
 *
 * Each test is tagged with every suite it's in (see ../../lib/suites.js):
 * all of them 'full-regression', and the Smoke Test's cases 'smoke-test'
 * too.
 ******************************************************************************/

const { describe, it, before, after, afterEach } = require('node:test')
const assert = require('node:assert/strict')

const { loginAs } = require('../../../lib/authentication')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../lib/testUsers')
const { createGroup, deleteGroup, addConfirmedMember, inviteToGroup } = require('../../../lib/groups')
const { setGroupSubscription } = require('../../../lib/groupSubscriptions')

const { startBrowser, stopBrowser, openAs, cleanUp } = require('../../lib/browser')
const { checkSuite } = require('../../lib/suites')
const groupLib = require('../../lib/groups')
const groupSubscriptionLib = require('../../lib/groupSubscriptions')

// Why the tests that check what setting a new member starts with are to-dos:
// they fail until it's fixed. See
// documentation/issues/GroupSubscription/bug/new-group-subscriptions-are-saved-without-a-status.md.
const NEW_SETTING_BUG = `A new member's notification setting is saved as null, so their bell says 'Group subscription: null'.`

describe('Read GroupSubscription', function() {

    // API sessions, for setting up and cleaning up.
    let user1 = null
    let user2 = null
    let user3 = null

    // The groups the tests make, to delete when the file is done. Deleting a
    // group deletes its members and their notification settings.
    const groups = []

    before(async function() {
        await startBrowser()

        await createSuiteUsers({
            'user1': { name: 'Test User1' },
            'user2': { name: 'Test User2' },
            'user3': { name: 'Test User3' }
        })

        user1 = await loginAs('user1')
        user2 = await loginAs('user2')
        user3 = await loginAs('user3')
    })

    afterEach(async function(t) {
        await cleanUp(t)
        checkSuite(t)
    })

    after(async function() {
        await stopBrowser()

        if ( user3 ) {
            for (const group of groups) {
                await deleteGroup(user3.session, group.id)
            }
        }
        await deleteSuiteUsers()
    })

    /**
     * Make a Public Group of User3's, through the API, with `members` as its
     * plain members.
     *
     * @param {Object[]} members Its plain members, as loginAs() returns
     * them.
     *
     * @returns {Promise<Group>}
     */
    const createTestGroup = async function(members) {
        const title = `Public Group ${groupLib.uniqueTag()}`
        const group = await createGroup(user3.session, {
            type: 'open',
            title: title,
            slug: title.toLowerCase().replaceAll(' ', '-')
        })
        groups.push(group)

        for (const member of members) {
            await addConfirmedMember(user3.session, member.session, group.id, member.user.id)
        }
        return group
    }

    /**
     * Assert that the group page open on `page` shows a bell, set to
     * `setting`. Right after joining a group or accepting an invitation to
     * it, the bell may take a moment to show, so this waits for it.
     *
     * @param {Page} page
     * @param {string} setting 'Posts', 'Mentions and Replies' or
     * 'Unsubscribe'.
     *
     * @returns {Promise<void>}
     */
    const assertBellShows = async function(page, setting) {
        await groupSubscriptionLib.getBell(page).waitFor()
        assert.equal(await groupSubscriptionLib.getSetting(page), setting)
    }

    /**
     * Assert that `group`'s page, open on `page`, shows the group, but no
     * bell. The bell loads with the group's profile, so with the profile
     * there, a bell would be too.
     *
     * @param {Page} page
     * @param {Group} group
     *
     * @returns {Promise<void>}
     */
    const assertNoBell = async function(page, group) {
        assert.equal(await groupLib.getGroupTitle(page).innerText(), group.title)
        assert.equal(await groupSubscriptionLib.getBell(page).count(), 0, `Expected no notification bell.`)
    }

    it('As a member, I can see my notification setting for a group.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const group = await createTestGroup([ user1 ])
        const { page } = await openAs('user1')

        // The bell shows User1's setting, whichever it is.
        const settings = [
            [ 'posts', 'Posts' ],
            [ 'mentions', 'Mentions and Replies' ],
            [ 'unsubscribed', 'Unsubscribe' ]
        ]
        for (const [ status, setting ] of settings) {
            await setGroupSubscription(user1.session, group.id, status)
            await groupLib.openGroup(page, group)
            await assertBellShows(page, setting)
        }

        // Its menu offers all three, each with an explanation.
        await groupSubscriptionLib.openBell(page)
        assert.deepEqual(await groupSubscriptionLib.getOfferedSettings(page), [
            {
                name: 'Posts',
                explanation: 'Notify when new posts are made to this group, you are mentioned, or replied to.'
            },
            {
                name: 'Mentions and Replies',
                explanation: 'Notify when you are mentioned or replied to.'
            },
            {
                name: 'Unsubscribe',
                explanation: 'Only notify for posts in this group you have explicitly subscribed to.'
            }
        ])
    })

    it('As a non-member, I have no notification setting for a group.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const group = await createTestGroup([ user1 ])
        const { page } = await openAs('user2')

        await groupLib.openGroup(page, group)
        await groupLib.getMembershipButton(page, 'Join').waitFor()
        await assertNoBell(page, group)
    })

    it('As a member, my notification setting goes away when I leave the group.', {
        tags: [ 'full-regression' ],
        todo: NEW_SETTING_BUG
    }, async function() {
        const group = await createTestGroup([ user1 ])
        // Not the setting a new member starts with, so that the test can tell
        // a new setting from the old one kept.
        await setGroupSubscription(user1.session, group.id, 'posts')
        const { page } = await openAs('user1')

        await groupLib.openGroup(page, group)
        await assertBellShows(page, 'Posts')

        // User1 leaves: the group has no bell for them.
        await groupLib.leaveGroup(page)
        await groupLib.openGroup(page, group)
        await groupLib.getMembershipButton(page, 'Join').waitFor()
        await assertNoBell(page, group)

        // They join again: it's back, set as it is for any new member, and
        // still is on a fresh page.
        await groupLib.joinGroup(page)
        await assertBellShows(page, 'Mentions and Replies')
        await groupLib.openGroup(page, group)
        await assertBellShows(page, 'Mentions and Replies')
    })

    it('As an invited member, I have a notification setting only once I accept.', {
        tags: [ 'full-regression' ],
        todo: NEW_SETTING_BUG
    }, async function() {
        const group = await createTestGroup([ user1 ])
        await inviteToGroup(user3.session, group.id, user2.user.id)
        const { page } = await openAs('user2')

        // Invited, User2 has no bell.
        await groupLib.openGroup(page, group)
        await groupLib.getMembershipButton(page, 'Accept').waitFor()
        await assertNoBell(page, group)

        // They accept: they do, and still do on a fresh page.
        await groupLib.acceptInvitation(page)
        await assertBellShows(page, 'Mentions and Replies')
        await groupLib.openGroup(page, group)
        await assertBellShows(page, 'Mentions and Replies')
    })
})
