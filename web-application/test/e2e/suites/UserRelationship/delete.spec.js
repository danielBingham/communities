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
 * Delete UserRelationship:
 * documentation/testing/test-cases/UserRelationship/delete/
 *
 * Every case: rejecting and cancelling friend requests, removing friends, and
 * unblocking people, and what follows from each.
 *
 * Each test starts with none of its users related, and sets up what it needs.
 *
 * Each test is tagged with every suite it's in (see ../../lib/suites.js):
 * all of them 'full-regression', and the Smoke Test's cases 'smoke-test'
 * too.
 ******************************************************************************/

const { describe, it, before, beforeEach, after, afterEach } = require('node:test')
const assert = require('node:assert/strict')

const { loginAs, logout } = require('../../../lib/authentication')
const { patchUser } = require('../../../lib/users')
const { createPost, deletePost } = require('../../../lib/posts')
const { makeFriends, sendFriendRequest, blockUser, clearRelationships } = require('../../../lib/relationships')

const { startBrowser, stopBrowser, openAs, cleanUp } = require('../../lib/browser')
const { checkSuite } = require('../../lib/suites')
const { openPage } = require('../../lib/app')
const userLib = require('../../lib/users')
const postLib = require('../../lib/posts')
const relationshipLib = require('../../lib/relationships')
const { eventually } = require('../../lib/wait')

describe('Delete UserRelationship', function() {

    // API sessions, for setting up and cleaning up.
    let user1 = null
    let user2 = null
    let user3 = null
    let user4 = null
    let user5 = null
    let user6 = null
    let user7 = null

    // Everyone whose relationships the tests change, to clear before each
    // test and after the last.
    let everyone = []

    before(async function() {
        await startBrowser()

        user1 = await loginAs('user1')
        user2 = await loginAs('user2')
        user3 = await loginAs('user3')
        user4 = await loginAs('user4')
        user5 = await loginAs('user5')
        user6 = await loginAs('user6')
        user7 = await loginAs('user7')
        everyone = [ user1, user2, user3, user4, user5, user6, user7 ]

        // Anyone can see their mutual friends with User5.
        await patchUser(user5.session, user5.user.id, { id: user5.user.id, privacyViewMutualFriends: 'public' })
    })

    beforeEach(async function() {
        await clearRelationships(everyone)
    })

    afterEach(async function(t) {
        await cleanUp(t)
        checkSuite(t)
    })

    after(async function() {
        await stopBrowser()

        if ( user5 ) {
            await patchUser(user5.session, user5.user.id, { id: user5.user.id, privacyViewMutualFriends: user5.user.privacyViewMutualFriends })
        }
        if ( everyone.length > 0 ) await clearRelationships(everyone)

        for (const user of everyone) {
            await logout(user.session)
        }
    })

    /**
     * Assert that a profile offers the friend and block buttons in
     * `expected`, and no others.
     *
     * @param {Locator} profileLocator
     * @param {string[]} expected   Their names, in order.
     *
     * @returns {Promise<void>}
     */
    const assertOffers = async function(profileLocator, expected) {
        await eventually(async () => assert.deepEqual(await relationshipLib.getRelationshipButtonNames(profileLocator), expected))
    }

    /**
     * Assert whether the user's Friends or Requests, on a fresh page, list
     * `other`.
     *
     * @param {Page} page A window of the user's.
     * @param {string} list 'Friends' or 'Requests'.
     * @param {Object} other As loginAs() returns them.
     * @param {boolean} expected
     *
     * @returns {Promise<void>}
     */
    const assertListed = async function(page, list, other, expected) {
        const path = list === 'Friends' ? '/friends' : '/friends/requests'
        await userLib.openUserList(page, path, list)
        assert.equal(await userLib.getUserBadge(page, other.user).count(), expected ? 1 : 0,
            `Expected ${other.fixture.name} ${expected ? 'in' : 'not in'} the user's ${list}.`)
    }

    it('As a user, I can reject a friend request.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        await sendFriendRequest(user1.session, user1.user.id, user2.user.id)
        const requester = await openAs('user1')
        const recipient = await openAs('user2')
        await assertListed(recipient.page, 'Requests', user1, true)

        // Rejected, it's gone from User1's profile...
        const profileLocator = await relationshipLib.openProfileButtons(recipient.page, user1.user)
        await assertOffers(profileLocator, [ 'Accept', 'Reject', 'Block' ])
        await relationshipLib.takeFriendAction(profileLocator, 'Reject')
        await assertOffers(profileLocator, [ 'Add Friend', 'Block' ])

        // ...and from both their Requests, without making them friends.
        await assertListed(recipient.page, 'Requests', user1, false)
        await assertListed(recipient.page, 'Friends', user1, false)
        await assertListed(requester.page, 'Requests', user2, false)
    })

    it(`As a user, it doesn't matter which of us removes the friendship.`, { tags: [ 'full-regression' ] }, async function() {
        await sendFriendRequest(user1.session, user1.user.id, user2.user.id)
        const requester = await openAs('user1')
        const accepter = await openAs('user2')

        const user1ProfileLocator = await relationshipLib.openProfileButtons(accepter.page, user1.user)
        await relationshipLib.takeFriendAction(user1ProfileLocator, 'Accept')
        await assertOffers(user1ProfileLocator, [ 'Remove', 'Block' ])

        // User1, who asked, removes User2. (In the Update UserRelationship
        // Smoke Test, the user who accepted does.)
        const user2ProfileLocator = await relationshipLib.openProfileButtons(requester.page, user2.user)
        await relationshipLib.takeFriendAction(user2ProfileLocator, 'Remove')
        await assertOffers(user2ProfileLocator, [ 'Add Friend', 'Block' ])
        await assertListed(requester.page, 'Friends', user2, false)
        await assertListed(accepter.page, 'Friends', user1, false)
    })

    it('As a user, I can cancel a friend request I sent.', { tags: [ 'full-regression' ] }, async function() {
        const requester = await openAs('user1')
        const recipient = await openAs('user2')

        const profileLocator = await relationshipLib.openProfileButtons(requester.page, user2.user)
        await relationshipLib.takeFriendAction(profileLocator, 'Add Friend')
        await assertListed(recipient.page, 'Requests', user1, true)

        await relationshipLib.takeFriendAction(profileLocator, 'Cancel')
        await assertOffers(profileLocator, [ 'Add Friend', 'Block' ])
        await assertListed(requester.page, 'Requests', user2, false)
        await assertListed(recipient.page, 'Requests', user1, false)
    })

    it('As two users, we can simultaneously remove each other without error.', { tags: [ 'full-regression' ] }, async function() {
        await makeFriends(user1.session, user1.user.id, user2.session, user2.user.id)
        const first = await openAs('user1')
        const second = await openAs('user2')

        // Anything the app doesn't handle, in either window.
        const errors = []
        for (const { page } of [ first, second ]) {
            page.on('pageerror', (error) => errors.push(error.message))
        }

        const user2ProfileLocator = await relationshipLib.openProfileButtons(first.page, user2.user)
        const user1ProfileLocator = await relationshipLib.openProfileButtons(second.page, user1.user)
        await assertOffers(user2ProfileLocator, [ 'Remove', 'Block' ])
        await assertOffers(user1ProfileLocator, [ 'Remove', 'Block' ])

        /**
         * Click "Remove" on a profile, and get the server's answer.
         *
         * @param {Locator} profileLocator
         *
         * @returns {Promise<number>} The response's status.
         */
        const remove = async function(profileLocator) {
            const answered = profileLocator.page().waitForResponse((response) => response.request().method() === 'DELETE'
                && /\/user\/[^/]+\/relationship\/[^/]+$/.test(new URL(response.url()).pathname))
            await relationshipLib.getRelationshipButton(profileLocator, 'Remove').click()
            const response = await answered
            return response.status()
        }

        // Whichever is second may find nothing left to remove: a 404, which
        // the app takes as removed.
        const statuses = await Promise.all([ remove(user2ProfileLocator), remove(user1ProfileLocator) ])
        assert.ok(statuses.includes(200), `Expected one of them to remove the other: ${statuses.join(', ')}.`)
        for (const status of statuses) {
            assert.ok([ 200, 404 ].includes(status), `Expected the friendship removed, or already gone: ${statuses.join(', ')}.`)
        }

        // Neither is the other's friend, and neither was shown an error.
        await assertOffers(user2ProfileLocator, [ 'Add Friend', 'Block' ])
        await assertOffers(user1ProfileLocator, [ 'Add Friend', 'Block' ])
        for (const { page } of [ first, second ]) {
            assert.equal(await page.getByRole('dialog').count(), 0, `Expected no error.`)
        }
        assert.deepEqual(errors, [])

        await assertListed(first.page, 'Friends', user2, false)
        await assertListed(second.page, 'Friends', user1, false)
    })

    describe('Unfriending', function() {

        it(`As a user, unfriending someone ends our access to each other's private posts.`, { tags: [ 'full-regression' ] }, async function() {
            await makeFriends(user3.session, user3.user.id, user4.session, user4.user.id)
            const posts = []
            try {
                const user3Post = await createPost(user3.session, user3.user.id, { visibility: 'private', content: postLib.uniqueText(`User3's private post`) })
                posts.push({ author: user3, post: user3Post })
                const user4Post = await createPost(user4.session, user4.user.id, { visibility: 'private', content: postLib.uniqueText(`User4's private post`) })
                posts.push({ author: user4, post: user4Post })

                const user3Window = await openAs('user3')
                const user4Window = await openAs('user4')

                /**
                 * Assert whether the user can see `author`'s post, on its own
                 * page and in their feed.
                 *
                 * @param {Page} page A window of the user's.
                 * @param {Object} author As loginAs() returns them.
                 * @param {Post} post
                 * @param {boolean} expected
                 *
                 * @returns {Promise<void>}
                 */
                const assertSees = async function(page, author, post, expected) {
                    const postLocator = postLib.getPostById(page, post.id)

                    await openPage(page, `/${author.user.username}/${post.id}`)
                    await postLib.waitForPermalinkPage(page)
                    if ( expected ) {
                        assert.equal(await postLib.getPostContent(postLocator).innerText(), post.content)
                    } else {
                        assert.equal(await postLib.getPostNotFoundError(page).count(), 1, `Expected ${author.fixture.name}'s post not to be found.`)
                        assert.equal(await page.getByText(post.content).count(), 0)
                    }

                    await openPage(page, '/')
                    await postLib.waitForPostList(page)
                    assert.equal(await postLocator.count(), expected ? 1 : 0, `Expected ${author.fixture.name}'s post ${expected ? 'in' : 'not in'} the feed.`)
                }

                await assertSees(user4Window.page, user3, user3Post, true)
                await assertSees(user3Window.page, user4, user4Post, true)

                // User4 removes User3, and neither can see the other's.
                const profileLocator = await relationshipLib.openProfileButtons(user4Window.page, user3.user)
                await relationshipLib.takeFriendAction(profileLocator, 'Remove')
                await assertSees(user4Window.page, user3, user3Post, false)
                await assertSees(user3Window.page, user4, user4Post, false)
            } finally {
                for (const { author, post } of posts) {
                    await deletePost(author.session, post.id)
                }
            }
        })

        it('As a user, unfriending someone removes our mutual friends.', { tags: [ 'full-regression' ] }, async function() {
            // User7 is friends with User4 and User5, who aren't friends.
            await makeFriends(user4.session, user4.user.id, user7.session, user7.user.id)
            await makeFriends(user5.session, user5.user.id, user7.session, user7.user.id)
            const viewer = await openAs('user4')
            const mutual = await openAs('user7')

            // User4 sees User7 as a mutual friend with User5.
            const user5ProfileLocator = await relationshipLib.waitForMutualFriends(viewer.page, user5.user, 1)
            assert.equal(await userLib.getMutualFriendsLink(user5ProfileLocator).innerText(), '1 mutual friend')
            const dialogLocator = await relationshipLib.openMutualFriends(user5ProfileLocator)
            await eventually(async () => assert.deepEqual(await relationshipLib.getMutualFriendNames(dialogLocator), [ user7.fixture.name ]))

            // User7 removes User5, and User4 doesn't any more.
            const profileLocator = await relationshipLib.openProfileButtons(mutual.page, user5.user)
            await relationshipLib.takeFriendAction(profileLocator, 'Remove')
            await relationshipLib.waitForMutualFriends(viewer.page, user5.user, 0)
            assert.equal(await userLib.getMutualFriendsLink(user5ProfileLocator).count(), 0, `Expected no mutual friends on User5's profile.`)
        })
    })

    describe('Unblocking', function() {

        it('As a user, I can unblock someone, after confirming, and then we can see each other and send friend requests.', { tags: [ 'full-regression' ] }, async function() {
            await blockUser(user4.session, user4.user.id, user6.user.id)
            const blocker = await openAs('user4')
            const blocked = await openAs('user6')

            // Blocked, User6 can't find User4.
            await userLib.openProfile(blocked.page, user4.user)
            assert.equal(await userLib.getNotFoundError(blocked.page).count(), 1, `Expected User4's profile not to be found.`)

            // It asks, and says what unblocking does.
            const user6ProfileLocator = await relationshipLib.openProfileButtons(blocker.page, user6.user)
            await assertOffers(user6ProfileLocator, [ 'Unblock' ])
            await relationshipLib.getRelationshipButton(user6ProfileLocator, 'Unblock').click()
            const dialogLocator = relationshipLib.getUnblockDialog(blocker.page, user6.fixture)
            await dialogLocator.waitFor()
            const question = await dialogLocator.innerText()
            assert.match(question, /allow them to see and interact with your public posts again/)
            assert.match(question, /allow them to send you a friend request/)

            const unblocked = relationshipLib.waitForRelationshipChange(blocker.page, 'DELETE')
            await dialogLocator.getByRole('button', { name: 'Yes', exact: true }).click()
            await unblocked
            await assertOffers(user6ProfileLocator, [ 'Add Friend', 'Block' ])

            // User6 finds User4 again, and can ask to be friends.
            await userLib.openUserList(blocked.page, '/friends/find', 'People')
            await userLib.searchUserList(blocked.page, 'People', user4.fixture.name)
            assert.equal(await userLib.getUserBadge(blocked.page, user4.user).count(), 1, `Expected User6 to find User4.`)

            const user4ProfileLocator = await relationshipLib.openProfileButtons(blocked.page, user4.user)
            await relationshipLib.takeFriendAction(user4ProfileLocator, 'Add Friend')
            await assertOffers(user4ProfileLocator, [ 'Cancel', 'Block' ])
        })
    })
})
