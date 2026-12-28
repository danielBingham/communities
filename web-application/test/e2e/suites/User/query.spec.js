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
 * Query User: documentation/testing/test-cases/User/query/
 *
 * Every case the integration tests don't cover: searching the lists of users,
 * mention suggestions, and the admin user list.
 *
 * Every fixture's name starts "Test User", and the server finds names that
 * are like what's searched as well as those that contain it, so a search for
 * "User3" finds nearly every fixture. So two of the suite's users have a
 * distinct word in their names ("Kingfisher", "Sparrowhawk") to search for,
 * and a list that filters shows just that user, of the suite's.
 *
 * Discover Friends and the admin user list have everyone on the site: the
 * users of the suites running at the same time, who come and go and are
 * active all the while, and, on staging, everyone else. So the tests only
 * check those lists for the suite's own users, and search for them first.
 *
 * Each test is tagged with every suite it's in (see ../../lib/suites.js):
 * all of them 'full-regression', and the Smoke Test's cases 'smoke-test'
 * too.
 ******************************************************************************/

const { describe, it, before, after, afterEach } = require('node:test')
const assert = require('node:assert/strict')

const { loginAs } = require('../../../lib/authentication')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../lib/testUsers')
const { createPost } = require('../../../lib/posts')
const { addComment } = require('../../../lib/postComments')
const { makeFriends, sendFriendRequest, blockUser } = require('../../../lib/relationships')
const { isFeatureEnabled } = require('../../../lib/system')
const { getFixture, getFixtures } = require('../../../lib/fixtures')
const { getRunId, getSuiteId } = require('../../../lib/suite')

const { startBrowser, stopBrowser, openAs, cleanUp } = require('../../lib/browser')
const { checkSuite } = require('../../lib/suites')
const { openPage } = require('../../lib/app')
const userLib = require('../../lib/users')
const postLib = require('../../lib/posts')
const commentLib = require('../../lib/comments')
const { eventually } = require('../../lib/wait')

// The feature that tracks when users were last active, which the admin user
// list sorts by.
const ACTIVITY_TRACKING_FEATURE = 'feat-292-mau-tracking'

describe('Query User', function() {

    // API sessions, for setting up and cleaning up.
    let user1 = null
    let user2 = null
    let user3 = null
    let user4 = null
    let user6 = null
    let userKingfisher = null
    let userSparrowhawk = null

    // User1's PUBLIC post, which User4 commented on before blocking User1, and
    // User3's PRIVATE post.
    let user1Post = null
    let user3Post = null

    before(async function() {
        await startBrowser()

        await createSuiteUsers({
            'user1': { name: 'Test User1' },
            'user2': { name: 'Test User2' },
            'user3': { name: 'Test User3' },
            'user4': { name: 'Test User4' },
            'user6': { name: 'Test User6' },
            'user-kingfisher': { name: 'Test User Kingfisher' },
            'user-sparrowhawk': { name: 'Test User Sparrowhawk' },
            'user-site-admin': { name: 'Test User Site Admin', siteRole: 'admin' },
            'user-unconfirmed': { name: 'Test User Unconfirmed', status: 'unconfirmed' },
            'user-banned': { name: 'Test User Banned', status: 'banned' },
            'user-invited': { name: 'Test User Invited', status: 'invited' },
            'user-rejected': { name: 'Test User Rejected', siteModeration: { status: 'rejected', flaggedBy: 'user1' } }
        })

        user1 = await loginAs('user1')
        user2 = await loginAs('user2')
        user3 = await loginAs('user3')
        user4 = await loginAs('user4')
        user6 = await loginAs('user6')
        userKingfisher = await loginAs('user-kingfisher')
        userSparrowhawk = await loginAs('user-sparrowhawk')

        // User1's friends: User3, User6 and Kingfisher. User6 isn't User3's
        // friend.
        await makeFriends(user1.session, user1.user.id, user3.session, user3.user.id)
        await makeFriends(user1.session, user1.user.id, user6.session, user6.user.id)
        await makeFriends(user1.session, user1.user.id, userKingfisher.session, userKingfisher.user.id)

        // User1 has asked User2 and Sparrowhawk to be friends.
        await sendFriendRequest(user1.session, user1.user.id, user2.user.id)
        await sendFriendRequest(user1.session, user1.user.id, userSparrowhawk.user.id)

        // User4 commented on User1's PUBLIC post, then blocked User1.
        user1Post = await createPost(user1.session, user1.user.id, { visibility: 'public', content: postLib.uniqueText('A post User4 commented on') })
        await addComment(user4.session, user1Post.id, 'A comment before blocking.')
        await blockUser(user4.session, user4.user.id, user1.user.id)

        user3Post = await createPost(user3.session, user3.user.id, { visibility: 'private', content: postLib.uniqueText(`User3's private post`) })
    })

    afterEach(async function(t) {
        await cleanUp(t)
        checkSuite(t)
    })

    after(async function() {
        await stopBrowser()
        await deleteSuiteUsers()
    })

    /**
     * Assert that the list on the page, searched, shows `user`, not User3,
     * and fewer users than it did before the search.
     *
     * @param {Page} page
     * @param {string} descriptor   What the list holds: 'People', 'Friends',
     * 'Requests'.
     * @param {Object} user As loginAs() returns them.
     * @param {number} totalBefore  How many the list had before the search.
     *
     * @returns {Promise<void>}
     */
    const assertSearchFound = async function(page, descriptor, user, totalBefore) {
        const names = await userLib.getUserBadgeNames(page)
        assert.equal(await userLib.getUserBadge(page, user.user).count(), 1, `Expected ${user.fixture.name} to be found, in: ${names.join(', ')}.`)
        assert.equal(await userLib.getUserBadge(page, user3.user).count(), 0, `Expected User3 not to be found, in: ${names.join(', ')}.`)

        const totalAfter = await userLib.getUserListTotal(page, descriptor)
        assert.ok(totalAfter < totalBefore, `Expected the search to filter the list down from ${totalBefore}: it has ${totalAfter}.`)
    }

    it('As a user, I can search for people by name on the Find Users page.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const { page } = await openAs('user1')

        // Discover Friends lists everyone.
        await userLib.openUserList(page, '/friends/find', 'People')
        const totalBefore = await userLib.getUserListTotal(page, 'People')

        await userLib.searchUserList(page, 'People', 'Kingfisher')
        await assertSearchFound(page, 'People', userKingfisher, totalBefore)
    })

    it('As a user, I can search for people by name on the Your Friends page.', { tags: [ 'full-regression' ] }, async function() {
        const { page } = await openAs('user1')

        await userLib.openUserList(page, '/friends', 'Friends')
        assert.deepEqual((await userLib.getUserBadgeNames(page)).sort(), [ user3, user6, userKingfisher ].map((user) => user.fixture.name).sort())

        await userLib.searchUserList(page, 'Friends', 'Kingfisher')
        await assertSearchFound(page, 'Friends', userKingfisher, 3)
        assert.equal((await userLib.getUserBadgeNames(page)).length, 1, `Expected only the matching friend.`)
    })

    it('As a user, I can search for people by name on the Pending -> Requests page.', { tags: [ 'full-regression' ] }, async function() {
        const { page } = await openAs('user1')

        await userLib.openUserList(page, '/friends/requests', 'Requests')
        assert.deepEqual((await userLib.getUserBadgeNames(page)).sort(), [ user2, userSparrowhawk ].map((user) => user.fixture.name).sort())

        await userLib.searchUserList(page, 'Requests', 'Sparrowhawk')
        await assertSearchFound(page, 'Requests', userSparrowhawk, 2)
        assert.equal((await userLib.getUserBadgeNames(page)).length, 1, `Expected only the matching request.`)
    })

    describe('Mention suggestions', function() {

        /**
         * Type `mention` after an '@' in `textboxLocator`, and get the names
         * suggested for it. The suggestions follow the typing, a request a
         * keystroke, so this waits for the one for the whole mention, and for
         * the page to show what it found.
         *
         * @param {Locator} textboxLocator  The post form's text box, or a
         * comment form's.
         * @param {string} mention  Without the '@'.
         *
         * @returns {Promise<string[]>}
         */
        const getSuggestionsFor = async function(textboxLocator, mention) {
            const page = textboxLocator.page()
            const suggested = page.waitForResponse((response) => {
                const url = new URL(response.url())
                return url.pathname.endsWith('/users') && url.searchParams.get('mention') === mention
            })

            // Start afresh, so the suggestions are for this mention alone.
            await textboxLocator.fill('')
            await textboxLocator.pressSequentially(`@${mention}`)
            const response = await suggested
            const found = await response.json()
            const names = found.list.map((id) => found.dictionary[id].name).sort()

            const optionsLocator = commentLib.getMentionSuggestions(page).getByRole('option')
            await eventually(async () => {
                assert.deepEqual((await optionsLocator.allInnerTexts()).sort(), names, `Expected the suggestions to show what was found.`)
            })
            return names
        }

        /**
         * Open `post`'s own page, and its comment form.
         *
         * @param {Page} page
         * @param {Object} author As loginAs() returns them.
         * @param {Post} post
         *
         * @returns {Promise<Locator>} The comment form's text box.
         */
        const openCommentForm = async function(page, author, post) {
            await page.goto(`/${author.user.username}/${post.id}`)
            await postLib.waitForPermalinkPage(page)
            const postLocator = postLib.getPostById(page, post.id)
            await commentLib.openCommentForm(postLocator)
            return commentLib.getCommentTextbox(commentLib.getCommentForm(postLocator))
        }

        it('As a user, mention suggestions in a new post offer only my friends.', { tags: [ 'full-regression' ] }, async function() {
            const { page } = await openAs('user1')

            await openPage(page, '/')
            await postLib.openPostForm(page)
            const textboxLocator = postLib.getPostFormTextbox(page)

            const forUser3 = await getSuggestionsFor(textboxLocator, 'Test User3')
            assert.ok(forUser3.includes(user3.fixture.name), `Expected User3, a friend, to be suggested: ${forUser3.join(', ')}.`)

            // User2's name is suggested only if they're a friend. The
            // friends whose names are like it still are.
            const forUser2 = await getSuggestionsFor(textboxLocator, 'Test User2')
            assert.ok( ! forUser2.includes(user2.fixture.name), `Expected User2, who isn't a friend, not to be suggested: ${forUser2.join(', ')}.`)
            for (const name of forUser2) {
                assert.ok([ user3, user6, userKingfisher ].map((user) => user.fixture.name).includes(name), `Expected only friends to be suggested, not ${name}.`)
            }

            await postLib.discardPostForm(page)
        })

        it('As a user, mention suggestions never offer someone on the other side of a block.', { tags: [ 'full-regression' ] }, async function() {
            const { page } = await openAs('user1')

            // User4 commented on the post, and the people who've commented
            // are suggested too: but User4 has blocked User1.
            const textboxLocator = await openCommentForm(page, user1, user1Post)
            const forUser4 = await getSuggestionsFor(textboxLocator, 'Test User4')
            assert.ok( ! forUser4.includes(user4.fixture.name), `Expected User4 not to be suggested: ${forUser4.join(', ')}.`)
            assert.ok(forUser4.includes(user3.fixture.name), `Expected User3, a friend whose name is like it, to be suggested: ${forUser4.join(', ')}.`)
        })

        it('As a user, mention suggestions in a comment only offer people who can see the post.', { tags: [ 'full-regression' ] }, async function() {
            const { page } = await openAs('user1')

            const textboxLocator = await openCommentForm(page, user3, user3Post)
            const forUser3 = await getSuggestionsFor(textboxLocator, 'Test User3')
            assert.ok(forUser3.includes(user3.fixture.name), `Expected User3, whose post it is, to be suggested: ${forUser3.join(', ')}.`)

            // User6 is User1's friend, but not User3's, so they can't see
            // User3's PRIVATE post.
            const forUser6 = await getSuggestionsFor(textboxLocator, 'Test User6')
            assert.ok( ! forUser6.includes(user6.fixture.name), `Expected User6, who can't see the post, not to be suggested: ${forUser6.join(', ')}.`)
        })
    })

    describe('The admin user list', function() {

        /**
         * How long ago a Last Active date the list shows was, in seconds,
         * roughly: '5 seconds ago', '3 minutes ago', '2 days ago', or 'on
         * 11/3/2026'. 'Never' is Infinity.
         *
         * @param {string} text
         *
         * @returns {number}
         */
        const secondsAgo = function(text) {
            if ( text === 'Never' ) {
                return Infinity
            }

            const relative = /^(\d+) (second|minute|hour|day)s? ago$/.exec(text)
            if ( relative !== null ) {
                const unit = { second: 1, minute: 60, hour: 60 * 60, day: 24 * 60 * 60 }[relative[2]]
                return Number(relative[1]) * unit
            }

            const date = /^on (\d+\/\d+\/\d+)$/.exec(text)
            if ( date !== null ) {
                return (Date.now() - new Date(date[1]).getTime()) / 1000
            }

            throw new Error(`Couldn't read the Last Active date '${text}'.`)
        }

        /**
         * Get what the Last Active column says for each row on the page, in
         * order. A value, read from the page.
         *
         * @param {Page} page
         *
         * @returns {Promise<string[]>}
         */
        const getLastActiveColumn = async function(page) {
            const rowsLocator = page.getByRole('row').filter({ has: page.getByRole('link') })
            const column = []
            for (const rowLocator of await rowsLocator.all()) {
                const values = await userLib.getAdminUserRowValues(page, rowLocator)
                column.push(values['Last Active'])
            }
            return column
        }

        /**
         * Assert that a Last Active column starts with someone who has been
         * active, and that each row was active no more recently than the one
         * before it, with those who never have been at the end.
         *
         * @param {string[]} column From getLastActiveColumn().
         *
         * @returns {void}
         */
        const assertMostRecentlyActiveFirst = function(column) {
            assert.notEqual(column[0], 'Never', `Expected the list to start with someone who has been active.`)
            for (let index = 1; index < column.length; index++) {
                assert.ok(secondsAgo(column[index]) >= secondsAgo(column[index - 1]),
                    `Expected the users in order of when they were last active: '${column[index]}' comes after '${column[index - 1]}'.`)
            }
        }

        it('As a site admin, I can see every user with their account status.', { tags: [ 'full-regression' ] }, async function(t) {
            if ( ! await isFeatureEnabled(ACTIVITY_TRACKING_FEATURE) ) {
                t.skip(`${ACTIVITY_TRACKING_FEATURE} feature is not enabled, so the list isn't sorted by activity.`)
                return
            }

            const { page } = await openAs('user-site-admin')
            const admin = getFixture('user-site-admin')
            const fixture1 = getFixture('user1')

            await openPage(page, '/')
            await userLib.openAdminUserList(page)

            // The columns.
            const headings = (await page.getByRole('row').first().getByRole('cell').allInnerTexts()).map((heading) => heading.trim()).filter((heading) => heading.length > 0)
            assert.deepEqual(headings, [ 'ID', 'Name', 'Username', 'Email', 'Status', 'Role', 'Last Active', 'Last Login Attempt', 'Joined' ])

            // The most recently active first.
            assertMostRecentlyActiveFirst(await getLastActiveColumn(page))

            // The same goes for the suite's own users, who are the list once
            // it's searched for how their emails start: the site admin is
            // among those who have been active, and the list ends with those
            // who never have. (Typing a search sorts the list by relevance, so
            // this opens the search by its address, which doesn't say how to
            // sort it.)
            const loaded = userLib.waitForAdminUserQuery(page)
            await page.goto(`/admin/users?email=communities-test-${getRunId()}-${getSuiteId()}-`)
            await userLib.waitForAdminUserList(page, await loaded)
            const suitesColumn = await getLastActiveColumn(page)
            assert.equal(suitesColumn.length, getFixtures().length, `Expected the suite's users, and no one else.`)
            assertMostRecentlyActiveFirst(suitesColumn)
            assert.equal(suitesColumn[suitesColumn.length - 1], 'Never', `Expected the list to end with someone who has never been active.`)
            const adminRowLocator = userLib.getAdminUserRow(page, admin)
            assert.equal(await adminRowLocator.count(), 1, `Expected the site admin in the list.`)
            assert.match((await userLib.getAdminUserRowValues(page, adminRowLocator))['Last Active'], /^\d+ (second|minute)s? ago$/)

            // Each account's status: unconfirmed, banned and invited, and the
            // user whose profile was rejected is listed.
            const statuses = [
                [ 'user-unconfirmed', 'unconfirmed' ],
                [ 'user-banned', 'banned' ],
                [ 'user-invited', 'invited' ],
                [ 'user-rejected', 'confirmed' ]
            ]
            for (const [ key, status ] of statuses) {
                const fixture = getFixture(key)
                await userLib.searchAdminUserList(page, 'Email', fixture.email)
                const rowLocator = userLib.getAdminUserRow(page, fixture)
                assert.equal(await rowLocator.count(), 1, `Expected ${key} to be listed.`)
                assert.equal((await userLib.getAdminUserRowValues(page, rowLocator)).Status, status, `Expected ${key} to show as ${status}.`)
            }

            // User1, by name, by their exact username, and by email.
            for (const [ field, text ] of [ [ 'Name', fixture1.name ], [ 'Username', fixture1.username ], [ 'Email', fixture1.email ] ]) {
                await userLib.searchAdminUserList(page, field, text)
                const rowLocator = userLib.getAdminUserRow(page, fixture1)
                assert.equal(await rowLocator.count(), 1, `Expected User1 to be found by ${field.toLowerCase()}.`)
                const values = await userLib.getAdminUserRowValues(page, rowLocator)
                assert.deepEqual(
                    [ values.ID, values.Name, values.Username, values.Email, values.Status, values.Role ],
                    [ fixture1.id, fixture1.name, fixture1.username, fixture1.email, 'confirmed', 'user' ]
                )
            }

            // User1's ID opens their admin page: their profile, and their
            // posts and comments.
            await userLib.getAdminUserRow(page, fixture1).getByRole('link', { name: fixture1.id, exact: true }).click()
            await page.waitForURL((url) => url.pathname === `/admin/user/${fixture1.id}`)
            const profileLocator = userLib.getProfile(page, fixture1)
            await profileLocator.waitFor()
            assert.equal((await userLib.getProfileName(profileLocator).innerText()).trim(), fixture1.name)
            assert.equal(await page.getByRole('button', { name: 'Posts', exact: true }).count(), 1, `Expected a Posts tab.`)
            assert.equal(await page.getByRole('button', { name: 'Comments', exact: true }).count(), 1, `Expected a Comments tab.`)
        })
    })
})
