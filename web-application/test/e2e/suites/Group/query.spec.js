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
 * Query Group: documentation/testing/test-cases/Group/query/
 *
 * Every case the integration tests don't cover. They cover which groups the
 * list includes for each kind of user, at the API
 * (GroupController/getGroups/); these check the pages show what the API
 * allows. The groups, their posts and their members are set up through the
 * API.
 *
 * Discover Groups lists every group on the site the user can see: those of the
 * suites running at the same time, which come and go, and, on staging,
 * everyone else's. So the tests never expect the whole list to stay as it was,
 * or this file's groups to be on its first page. They search for the tag at
 * the end of their titles first, which narrows the list to them.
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
    joinOpenGroup,
    inviteToGroup,
    requestToJoinGroup
} = require('../../../lib/groups')
const { createGroupPost } = require('../../../lib/posts')

const { startBrowser, stopBrowser, openAs, cleanUp } = require('../../lib/browser')
const { checkSuite } = require('../../lib/suites')
const { openPage } = require('../../lib/app')
const groupLib = require('../../lib/groups')
const postLib = require('../../lib/posts')

describe('Query Group', function() {

    // API sessions, for setting up and cleaning up.
    let user1 = null
    let user2 = null
    let user3 = null
    let user7 = null

    // The tag at the end of every title of this file's groups.
    const tag = groupLib.uniqueTag()

    // User1's groups, by what the cases call them. User3 is a member of the
    // Public, Private and Hidden Groups, and of the Public Group's subgroups;
    // User7 is a member of none.
    const groups = {}

    /**
     * Make a group of User1's, through the API, with a title ending in this
     * file's tag.
     *
     * @param {string} label What the cases call it: 'Public Group', 'Big
     * Group', ...
     * @param {string} type 'open', 'private' or 'hidden'.
     * @param {Group} [parent] For a subgroup, its parent.
     *
     * @returns {Promise<Group>}
     */
    const createTaggedGroup = async function(label, type, parent) {
        const title = `${label} ${tag}`
        const fields = { title: title, slug: title.toLowerCase().replaceAll(' ', '-') }
        groups[label] = parent
            ? await createSubgroup(user1.session, parent.id, type, fields)
            : await createGroup(user1.session, { type: type, ...fields })
        return groups[label]
    }

    /**
     * Post in `group`, as User1, through the API.
     *
     * @param {Group} group
     *
     * @returns {Promise<Post>}
     */
    const postIn = async function(group) {
        return await createGroupPost(user1.session, user1.user.id, group.id, group.type, {
            content: postLib.uniqueText(`A post in ${group.title}`)
        })
    }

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
        user7 = await loginAs('user7')

        for (const [ label, type ] of [ [ 'Public Group', 'open' ], [ 'Private Group', 'private' ], [ 'Hidden Group', 'hidden' ] ]) {
            await postIn(await createTaggedGroup(label, type))
            await addConfirmedMember(user1.session, user3.session, groups[label].id, user3.user.id)
        }
        for (const [ label, type ] of [ [ 'Public - Public Group', 'open' ], [ 'Public - Private Group', 'private' ], [ 'Public - Hidden Group', 'hidden' ] ]) {
            await createTaggedGroup(label, type, groups['Public Group'])
            await addConfirmedMember(user1.session, user3.session, groups[label].id, user3.user.id)
        }

        // User7 has been invited to one group, and asked to join another.
        await createTaggedGroup('Invite Group', 'private')
        await inviteToGroup(user1.session, groups['Invite Group'].id, user7.user.id)
        await createTaggedGroup('Request Group', 'private')
        await requestToJoinGroup(user7.session, groups['Request Group'].id, user7.user.id)

        // Big Group has the most members, Busy Group the most posts, and
        // Quiet Group, made last, the most recent post.
        await createTaggedGroup('Big Group', 'open')
        await joinOpenGroup(user2.session, groups['Big Group'].id, user2.user.id)
        await joinOpenGroup(user3.session, groups['Big Group'].id, user3.user.id)
        await postIn(groups['Big Group'])

        await createTaggedGroup('Busy Group', 'open')
        for (let count = 0; count < 3; count++) {
            await postIn(groups['Busy Group'])
        }

        await createTaggedGroup('Quiet Group', 'open')
        await postIn(groups['Quiet Group'])
    })

    afterEach(async function(t) {
        await cleanUp(t)
        checkSuite(t)
    })

    after(async function() {
        await stopBrowser()

        // Deleting a group deletes its subgroups, posts and members.
        if ( user1 ) {
            for (const group of Object.values(groups)) {
                if ( group.parentId === null ) {
                    await deleteGroup(user1.session, group.id)
                }
            }
        }
        await deleteSuiteUsers()
    })

    /**
     * Open Discover Groups, and wait for its list.
     *
     * @param {Page} page
     *
     * @returns {Promise<void>}
     */
    const openDiscoverGroups = async function(page) {
        await openPage(page, '/groups')
        await page.getByRole('navigation', { name: 'Groups', exact: true })
            .getByRole('link', { name: 'Discover Groups', exact: true }).click()
        await page.waitForURL((url) => url.pathname === '/groups/find')
        await groupLib.waitForGroupList(page)
    }

    /**
     * Get which of `labels`' groups the list of groups on the page shows.
     *
     * @param {Page} page
     * @param {string[]} labels What the cases call them: 'Public Group', ...
     *
     * @returns {Promise<string[]>} The labels of those shown, in the order
     * given.
     */
    const getShown = async function(page, labels) {
        const shown = []
        for (const label of labels) {
            if ( await groupLib.getGroupBadge(page, groups[label]).count() > 0 ) {
                shown.push(label)
            }
        }
        return shown
    }

    /**
     * Get the order the list of groups on the page shows `labels`' groups
     * in, among its others.
     *
     * @param {Page} page
     * @param {string[]} labels What the cases call them: 'Big Group', ...
     *
     * @returns {Promise<string[]>} Their labels, in the list's order.
     */
    const getOrder = async function(page, labels) {
        const bySlug = Object.fromEntries(labels.map((label) => [ groups[label].slug, label ]))
        return (await groupLib.getGroupSlugs(page)).filter((slug) => slug in bySlug).map((slug) => bySlug[slug])
    }

    /**
     * Assert that `first` comes before each of `rest` in `order`, and that
     * they're all in it.
     *
     * @param {string[]} order From getOrder().
     * @param {string} first
     * @param {string[]} rest
     *
     * @returns {void}
     */
    const assertFirst = function(order, first, rest) {
        for (const label of [ first, ...rest ]) {
            assert.ok(order.includes(label), `Expected ${label} in the list: it shows ${JSON.stringify(order)}.`)
        }
        for (const label of rest) {
            assert.ok(order.indexOf(first) < order.indexOf(label), `Expected ${first} before ${label}: ${JSON.stringify(order)}.`)
        }
    }

    /**
     * As `page`'s user, find `label`'s group on Discover Groups, and get how
     * many members and posts its badge says it has.
     *
     * @param {Page} page
     * @param {string} label What the cases call it.
     *
     * @returns {Promise<Object>} { members, posts }
     */
    const getCounts = async function(page, label) {
        await openDiscoverGroups(page)
        await groupLib.searchGroups(page, tag)
        const badgeLocator = groupLib.getGroupBadge(page, groups[label])
        assert.equal(await badgeLocator.count(), 1, `Expected ${label} on Discover Groups.`)
        return await groupLib.getGroupCounts(badgeLocator)
    }

    it('As a user, the Find Group list only includes groups I am allowed to see.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const nonMember = await openAs('user7')
        const member = await openAs('user3')
        const labels = [ 'Public Group', 'Private Group', 'Hidden Group' ]

        // A member of none sees the Public and Private Groups, not the
        // Hidden.
        await openDiscoverGroups(nonMember.page)
        await groupLib.searchGroups(nonMember.page, tag)
        assert.deepEqual(await getShown(nonMember.page, labels), [ 'Public Group', 'Private Group' ])

        // A member of all three sees all three.
        await openDiscoverGroups(member.page)
        await groupLib.searchGroups(member.page, tag)
        assert.deepEqual(await getShown(member.page, labels), labels)
    })

    describe('Group Lists', function() {

        it('As a user, I can filter the Find Group list using the Search control.', { tags: [ 'full-regression' ] }, async function() {
            const { page } = await openAs('user3')

            // Part of a group's name: the list has that group, and not the
            // others.
            await openDiscoverGroups(page)
            await groupLib.searchGroups(page, 'Quiet')
            assert.deepEqual(await getShown(page, [ 'Quiet Group', 'Big Group', 'Busy Group', 'Public Group' ]), [ 'Quiet Group' ])
            const found = await groupLib.getGroupListTotal(page)

            // Cleared, the whole list is back: at least every group of this
            // file's, all of which User3 can see.
            await groupLib.clearGroupSearch(page)
            assert.equal(await groupLib.getGroupSearchBox(page).inputValue(), '')
            const everything = await groupLib.getGroupListTotal(page)
            const thisFiles = Object.keys(groups).length
            assert.ok(everything >= thisFiles && everything > found,
                `Expected at least this file's ${thisFiles} groups, and more than the ${found} the search found: the list has ${everything}.`)

            // Nothing matching: an empty list, and no error.
            await groupLib.searchGroups(page, 'xqzvjk wpfyqb')
            assert.equal(await groupLib.getGroupListCount(page).innerText(), '0 Groups')
            assert.deepEqual(await groupLib.getGroupSlugs(page), [])
            assert.equal(await page.getByRole('dialog').count(), 0, `Expected no error.`)
        })

        it('As a user, the Find Group list includes subgroups I can see.', { tags: [ 'full-regression' ] }, async function() {
            const { page } = await openAs('user7')

            await openDiscoverGroups(page)
            await groupLib.searchGroups(page, tag)
            assert.deepEqual(await getShown(page, [ 'Public - Public Group', 'Public - Private Group', 'Public - Hidden Group' ]),
                [ 'Public - Public Group', 'Public - Private Group' ])
        })

        it(`As a user, Your Groups lists my groups, and those I've been invited to or asked to join.`, { tags: [ 'full-regression' ] }, async function() {
            const invited = await openAs('user7')
            const member = await openAs('user3')

            /**
             * Open Your Groups, from the Groups page's menu, and wait for its
             * list.
             *
             * @param {Page} page
             *
             * @returns {Promise<void>}
             */
            const openYourGroups = async function(page) {
                await openPage(page, '/groups/find')
                await page.getByRole('navigation', { name: 'Groups', exact: true })
                    .getByRole('link', { name: 'Your Groups', exact: true }).click()
                await page.waitForURL((url) => url.pathname === '/groups')
                await groupLib.waitForGroupList(page)
            }

            /**
             * Open `label`'s group from its badge in the list on `page`.
             *
             * @param {Page} page
             * @param {string} label What the cases call it.
             *
             * @returns {Promise<void>}
             */
            const openFromList = async function(page, label) {
                await groupLib.getGroupBadge(page, groups[label]).getByRole('link', { name: groups[label].title, exact: true }).click()
                await page.waitForURL((url) => url.pathname === `/group/${groups[label].slug}`)
                await groupLib.waitForGroupPage(page)
            }

            // User7 has the group they're invited to, which offers to accept or
            // reject the invitation...
            await openYourGroups(invited.page)
            assert.deepEqual(await getShown(invited.page, [ 'Invite Group', 'Request Group' ]), [ 'Invite Group', 'Request Group' ])
            await openFromList(invited.page, 'Invite Group')
            assert.equal(await groupLib.getMembershipButton(invited.page, 'Accept').count(), 1, `Expected to be offered "Accept".`)
            assert.equal(await groupLib.getMembershipButton(invited.page, 'Reject').count(), 1, `Expected to be offered "Reject".`)

            // ...and the one they've asked to join, which offers to cancel.
            await openYourGroups(invited.page)
            await openFromList(invited.page, 'Request Group')
            assert.equal(await groupLib.getMembershipButton(invited.page, 'Cancel').count(), 1, `Expected to be offered "Cancel".`)

            // User3 has the Public Group and each of its subgroups.
            const publicGroups = [ 'Public Group', 'Public - Public Group', 'Public - Private Group', 'Public - Hidden Group' ]
            await openYourGroups(member.page)
            assert.deepEqual(await getShown(member.page, publicGroups), publicGroups)
        })

        it('As a user, I can sort groups by members, activity and age.', { tags: [ 'full-regression' ] }, async function() {
            const { page } = await openAs('user7')
            const labels = [ 'Big Group', 'Busy Group', 'Quiet Group' ]

            // Recent Activity, unless told otherwise.
            await openDiscoverGroups(page)
            assert.equal((await groupLib.getGroupSortButton(page).innerText()).trim(), 'Recent Activity')

            // The order is checked with the list narrowed to this file's
            // groups: other files' come and go. Searching sorts the list by
            // relevance.
            await groupLib.searchGroups(page, tag)
            assert.equal((await groupLib.getGroupSortButton(page).innerText()).trim(), 'Relevance')

            await groupLib.chooseGroupSort(page, 'Recent Activity')
            assertFirst(await getOrder(page, labels), 'Quiet Group', [ 'Big Group', 'Busy Group' ])

            await groupLib.chooseGroupSort(page, 'Most Members')
            assertFirst(await getOrder(page, labels), 'Big Group', [ 'Busy Group', 'Quiet Group' ])

            await groupLib.chooseGroupSort(page, 'Most Activity')
            assertFirst(await getOrder(page, labels), 'Busy Group', [ 'Big Group', 'Quiet Group' ])

            await groupLib.chooseGroupSort(page, 'Newest')
            assertFirst(await getOrder(page, labels), 'Quiet Group', [ 'Big Group', 'Busy Group' ])
        })

        it(`As a user, a group's member and post counts stay right as members join and leave and posts come and go.`, { tags: [ 'full-regression' ] }, async function() {
            const group = groups['Big Group']
            const text = postLib.uniqueText('A post to count')
            const { page } = await openAs('user7')

            const before = await getCounts(page, 'Big Group')

            // Join: one more member.
            await groupLib.openGroup(page, group)
            await groupLib.joinGroup(page)
            assert.deepEqual(await getCounts(page, 'Big Group'), { members: before.members + 1, posts: before.posts })

            // Post: one more post.
            await groupLib.openGroup(page, group)
            await groupLib.openGroupPostForm(page, group)
            await groupLib.getGroupPostFormTextbox(page, group).fill(text)
            await postLib.submitPost(page, `/group/${group.slug}`)
            assert.deepEqual(await getCounts(page, 'Big Group'), { members: before.members + 1, posts: before.posts + 1 })

            // Delete it: one fewer.
            await groupLib.openGroup(page, group)
            await postLib.waitForPostList(page)
            await postLib.deletePost(page, postLib.getPostByText(page, text))
            assert.deepEqual(await getCounts(page, 'Big Group'), { members: before.members + 1, posts: before.posts })

            // Leave: one fewer member.
            await groupLib.openGroup(page, group)
            await groupLib.leaveGroup(page)
            assert.deepEqual(await getCounts(page, 'Big Group'), before)
        })
    })
})
