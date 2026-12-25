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
 * Delete User: documentation/testing/test-cases/User/delete/
 *
 * Every case that doesn't need a Stripe sandbox. Where the cases register a
 * new account to delete, each test creates a user of its own.
 *
 * Each test is tagged with every suite it's in (see ../../lib/suites.js):
 * all of them 'full-regression', and the Smoke Test's cases 'smoke-test'
 * too.
 ******************************************************************************/

const { describe, it, before, after, afterEach } = require('node:test')
const assert = require('node:assert/strict')

const { loginAs } = require('../../../lib/authentication')
const { createSuiteUsers, deleteSuiteUsers, createTestUsers } = require('../../../lib/testUsers')
const { createPost, createGroupPost } = require('../../../lib/posts')
const { addComment } = require('../../../lib/postComments')
const { addReaction } = require('../../../lib/postReactions')
const { createGroup, deleteGroup, addConfirmedMember } = require('../../../lib/groups')
const { makeFriends } = require('../../../lib/relationships')
const { getFixture } = require('../../../lib/fixtures')

const { startBrowser, stopBrowser, openAs, openLoggedOut, cleanUp } = require('../../lib/browser')
const { checkSuite } = require('../../lib/suites')
const { openPage, submitLogIn, getLogInError, getLogInButton } = require('../../lib/app')
const userLib = require('../../lib/users')
const postLib = require('../../lib/posts')
const commentLib = require('../../lib/comments')
const groupLib = require('../../lib/groups')
const groupMemberLib = require('../../lib/groupMembers')
const { eventually } = require('../../lib/wait')

describe('Delete User', function() {

    // An API session, for setting up and cleaning up.
    let user1 = null

    // The groups the tests make for User1, to delete when the file is done.
    const groups = []

    before(async function() {
        await startBrowser()

        await createSuiteUsers({
            'user1': { name: 'Test User1' },
            'user-site-admin': { name: 'Test User Site Admin', siteRole: 'admin' }
        })

        user1 = await loginAs('user1')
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
     * Make a Public group of User1's, through the API, that anyone may post
     * in, with `member` in it.
     *
     * @param {Object} member As loginAs() returns them.
     *
     * @returns {Promise<Group>}
     */
    const createGroupWith = async function(member) {
        const title = `Public Group ${groupLib.uniqueTag()}`
        const group = await createGroup(user1.session, {
            type: 'open',
            postPermissions: 'anyone',
            title: title,
            slug: title.toLowerCase().replaceAll(' ', '-')
        })
        groups.push(group)
        await addConfirmedMember(user1.session, member.session, group.id, member.user.id)
        return group
    }

    /**
     * Assert that `fixture`'s account can no longer be logged into: the
     * login page says the log in failed.
     *
     * @param {Object} fixture  As getFixture() gives it.
     *
     * @returns {Promise<void>}
     */
    const assertCantLogIn = async function(fixture) {
        const { page } = await openLoggedOut({ label: `${fixture.key}-log-in` })
        await submitLogIn(page, fixture)
        await getLogInError(page).waitFor()
        assert.equal((await getLogInError(page).innerText()).trim(), 'Login failed.')
        assert.equal(await getLogInButton(page).isVisible(), true, `Expected to still be logged out.`)
    }

    it('As a user, I can delete my account.', { tags: [ 'smoke-test', 'full-regression' ] }, async function(t) {
        await createTestUsers(t, { 'user-delete': { name: 'Test User Delete' } })
        const { page, fixture } = await openAs('user-delete')

        await openPage(page, '/')
        await userLib.openAccountPage(page, 'Danger Zone')
        await userLib.deleteAccount(page)

        // Deleted, they're logged out, on the root page...
        assert.equal(new URL(page.url()).pathname, '/')
        assert.equal(await getLogInButton(page).isVisible(), true)

        // ...and can't log in again.
        await assertCantLogIn(fixture)
    })

    it('As a user with MFA, I can delete my account.', { tags: [ 'full-regression' ] }, async function(t) {
        await createTestUsers(t, { 'user-delete-mfa': { name: 'Test User Delete MFA', multifactor: 'enabled' } })
        const fixture = getFixture('user-delete-mfa')
        const { page } = await openLoggedOut({ label: fixture.key })

        await userLib.logInWithMultifactor(page, fixture, fixture.multifactorSecret)
        await userLib.openAccountPage(page, 'Danger Zone')
        await userLib.deleteAccount(page)

        assert.equal(await getLogInButton(page).isVisible(), true)
        await assertCantLogIn(fixture)
    })

    describe('What deleting removes', function() {

        it('As a user, deleting my account removes everything I made.', { tags: [ 'full-regression' ] }, async function(t) {
            await createTestUsers(t, { 'user-delete-content': { name: 'Test User Delete Content' } })
            const deleted = await loginAs('user-delete-content')

            // The user is User1's friend, commented on and liked User1's
            // PUBLIC post (which User1 liked too), made a PUBLIC post of
            // their own, and joined and posted in User1's group.
            await makeFriends(user1.session, user1.user.id, deleted.session, deleted.user.id)
            const user1Post = await createPost(user1.session, user1.user.id, { visibility: 'public', content: postLib.uniqueText('A post to comment on') })
            const comment = await addComment(deleted.session, user1Post.id, postLib.uniqueText('A comment to delete'))
            await addReaction(deleted.session, user1Post.id, 'like')
            await addReaction(user1.session, user1Post.id, 'like')
            const ownPost = await createPost(deleted.session, deleted.user.id, { visibility: 'public', content: postLib.uniqueText('A post to delete') })
            const group = await createGroupWith(deleted)
            const groupPost = await createGroupPost(deleted.session, deleted.user.id, group.id, 'open', { content: postLib.uniqueText('A group post to delete') })

            const user = await openAs('user-delete-content')
            await openPage(user.page, '/')
            await userLib.openAccountPage(user.page, 'Danger Zone')
            await userLib.deleteAccount(user.page)
            assert.equal(await getLogInButton(user.page).isVisible(), true, `Expected to be logged out.`)
            await assertCantLogIn(deleted.fixture)

            const { page } = await openAs('user1')

            // User1's post: the comment and the like are gone, and only
            // User1's like is counted.
            await page.goto(`/${user1.user.username}/${user1Post.id}`)
            await postLib.waitForPermalinkPage(page)
            const postLocator = postLib.getPostById(page, user1Post.id)
            assert.equal(await postLocator.count(), 1)
            assert.equal(await commentLib.getCommentById(postLocator, comment.id).count(), 0, `Expected the comment to be gone.`)
            assert.equal((await postLocator.getByRole('button', { name: 'View reactions', exact: true }).innerText()).trim(), '1')

            // Their post isn't in User1's feed.
            await openPage(page, '/')
            await postLib.waitForPostList(page)
            assert.equal(await postLib.getPostById(page, ownPost.id).count(), 0, `Expected their post to be gone from the feed.`)

            // Their profile isn't found.
            await userLib.openProfile(page, deleted.user)
            assert.equal(await userLib.getNotFoundError(page).count(), 1, `Expected their profile not to be found.`)

            // They're not among User1's friends.
            await userLib.openUserList(page, '/friends', 'Friends')
            assert.equal(await userLib.getUserBadge(page, deleted.user).count(), 0, `Expected them not to be listed as a friend.`)

            // Their group post and membership are gone.
            await groupLib.openGroup(page, group)
            await postLib.waitForPostList(page)
            assert.equal(await postLib.getPostById(page, groupPost.id).count(), 0, `Expected their group post to be gone.`)
            await groupMemberLib.openMemberList(page, 'Members')
            assert.equal(await groupMemberLib.getMemberBadge(page, deleted.fixture).count(), 0, `Expected them not to be a member.`)
            assert.equal(await groupMemberLib.getMemberBadge(page, user1.fixture).count(), 1, `Expected User1 still to be a member.`)
        })

        it('As a group member, someone who deleted their account is no longer counted in the group.', { tags: [ 'full-regression' ] }, async function(t) {
            await createTestUsers(t, { 'user-delete-member': { name: 'Test User Delete Member' } })
            const member = await loginAs('user-delete-member')
            const group = await createGroupWith(member)
            await createGroupPost(member.session, member.user.id, group.id, 'open', { content: postLib.uniqueText('A group post to delete') })

            /**
             * Open Your Groups as User1, and get the group's counts.
             *
             * @param {Page} page
             *
             * @returns {Promise<Object>} `{ members, posts }`
             */
            const getCounts = async function(page) {
                await openPage(page, '/groups')
                await groupLib.waitForGroupList(page)
                const badgeLocator = groupLib.getGroupBadge(page, group)
                assert.equal(await badgeLocator.count(), 1, `Expected the group on Your Groups.`)
                return await groupLib.getGroupCounts(badgeLocator)
            }

            const { page } = await openAs('user1')
            assert.deepEqual(await getCounts(page), { members: 2, posts: 1 })

            const user = await openAs('user-delete-member')
            await openPage(user.page, '/')
            await userLib.openAccountPage(user.page, 'Danger Zone')
            await userLib.deleteAccount(user.page)

            assert.deepEqual(await getCounts(page), { members: 1, posts: 0 })
        })

        it('As a site admin, I can delete another user from the admin user list, ending their sessions.', { tags: [ 'full-regression' ] }, async function(t) {
            await createTestUsers(t, { 'user-delete-by-admin': { name: 'Test User Delete By Admin' } })
            const user = await openAs('user-delete-by-admin')
            const fixture = user.fixture
            await openPage(user.page, '/')

            const { page } = await openAs('user-site-admin')
            await openPage(page, '/')
            await userLib.openAdminUserList(page)
            await userLib.searchAdminUserList(page, 'Email', fixture.email)
            const rowLocator = userLib.getAdminUserRow(page, fixture)
            assert.equal(await rowLocator.count(), 1, `Expected the user in the list.`)

            // Delete asks whether you're sure...
            await userLib.openAdminUserMenu(rowLocator)
            await rowLocator.getByRole('menuitem', { name: 'Delete', exact: true }).click()
            const dialogLocator = page.getByRole('alertdialog')
            await dialogLocator.waitFor()
            assert.equal((await dialogLocator.getByText(`Are you sure you want to delete ${fixture.name}?`).count()), 1)

            // ...and once you are, the user's gone from the list.
            const deleted = page.waitForResponse((response) => response.request().method() === 'DELETE'
                && new URL(response.url()).pathname.endsWith(`/user/${fixture.id}`))
            await dialogLocator.getByRole('button', { name: 'Yes', exact: true }).click()
            assert.equal((await deleted).ok(), true, `Expected the user to be deleted.`)
            await eventually(async () => assert.equal(await rowLocator.count(), 0, `Expected the user to be gone from the list.`))

            // Their window is logged out as soon as it asks for anything.
            await user.page.reload()
            await getLogInButton(user.page).waitFor()
            assert.equal(await getLogInButton(user.page).isVisible(), true, `Expected the deleted user to be logged out.`)
        })
    })
})
