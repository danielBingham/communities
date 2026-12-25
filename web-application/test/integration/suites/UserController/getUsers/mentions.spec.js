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

const { describe, it, before, after } = require('node:test')
const assert = require('node:assert/strict')

const { logout, loginAs } = require('../../../../lib/authentication')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../../lib/testUsers')
const { createGroup, deleteGroup } = require('../../../../lib/groups')
const { addComment } = require('../../../../lib/postComments')
const { createPost, createGroupPost, deleteAllPostsForUser } = require('../../../../lib/posts')
const { makeFriends, blockUser, clearRelationships } = require('../../../../lib/relationships')
const { getUsers } = require('../../../../lib/users')

// The users these tests log in as, or act on.
before(async function() {
    await createSuiteUsers({
        'user1': { name: 'Test User1' },
        'user2': { name: 'Test User2' },
        'user3': { name: 'Test User3' },
        'user4': { name: 'Test User4' },
        'user5': { name: 'Test User5' },
        'user6': { name: 'Test User6' },
        'user7': { name: 'Test User7' },
        'user-site-moderator': { name: 'Test User Site Moderator', siteRole: 'moderator' }
    })
})

after(async function() {
    await deleteSuiteUsers()
})

// GET /users?mention=... suggests the people a user can mention: in a new
// feed post, their friends; in a comment on a post, the post's author, the
// people who've commented on it, and the friends who can view it; and in a
// group, its members and, depending on the group, their friends.  Nobody on
// either side of a block with the user is ever suggested.
//
// Every fixture's name starts with "Test", so a mention of "Test" matches
// each of them the query allows.
describe('GET /users?mention', function() {

    /**
     * Get the ids of the users suggested to `account` for a mention of "Test".
     *
     * @param {Object} account      From loginAs().
     * @param {Object} [context]    Where the mention is: `{ postId }` for a
     * comment on a post, `{ postId, groupId }` for a comment on a group post,
     * nothing for a new feed post.
     *
     * @returns {Promise<string[]>}
     */
    const getSuggestedIds = async function(account, context) {
        const response = await getUsers(account.session, { mention: 'Test', ...context })
        assert.equal(response.status, 200)
        return response.content.list
    }

    // user1 comments on user2's posts. user1's friends are user2, user3 (who
    // isn't user2's friend), user4 (whom user2 has blocked) and the site
    // moderator (who can view every post).
    describe('in a comment on a feed post', function() {

        let commenter = null
        let author = null
        let stranger = null
        let blocked = null
        let moderator = null

        let privatePost = null
        let publicPost = null

        before(async function() {
            commenter = await loginAs('user1')
            author = await loginAs('user2')
            stranger = await loginAs('user3')
            blocked = await loginAs('user4')
            moderator = await loginAs('user-site-moderator')

            await clearRelationships([ commenter, author, stranger, blocked, moderator ])
            await deleteAllPostsForUser(author.session, author.user.id)

            await makeFriends(commenter.session, commenter.user.id, author.session, author.user.id)
            await makeFriends(commenter.session, commenter.user.id, stranger.session, stranger.user.id)
            await makeFriends(commenter.session, commenter.user.id, blocked.session, blocked.user.id)
            await makeFriends(commenter.session, commenter.user.id, moderator.session, moderator.user.id)
            await blockUser(author.session, author.user.id, blocked.user.id)

            privatePost = await createPost(author.session, author.user.id, { visibility: 'private' })
            publicPost = await createPost(author.session, author.user.id, { visibility: 'public' })
        })

        after(async function() {
            await deleteAllPostsForUser(author.session, author.user.id)
            await clearRelationships([ commenter, author, stranger, blocked, moderator ])

            await logout(commenter.session)
            await logout(author.session)
            await logout(stranger.session)
            await logout(blocked.session)
            await logout(moderator.session)
        })

        it(`Should suggest only the friends who can view a PRIVATE post: its author's friends, and site moderators`, async function() {
            const suggested = await getSuggestedIds(commenter, { postId: privatePost.id })

            assert.ok(suggested.includes(author.user.id), `Expected the post's author to be suggested.`)
            assert.ok(suggested.includes(moderator.user.id), `Expected the site moderator, who can view every post, to be suggested.`)
            assert.ok( ! suggested.includes(stranger.user.id), `Expected User3, who isn't the author's friend, not to be suggested.`)
            assert.ok( ! suggested.includes(blocked.user.id), `Expected User4, whom the author blocked, not to be suggested.`)
        })

        it(`Should suggest the friends who can view a PUBLIC post, but not those in a block with its author`, async function() {
            const suggested = await getSuggestedIds(commenter, { postId: publicPost.id })

            assert.ok(suggested.includes(author.user.id), `Expected the post's author to be suggested.`)
            assert.ok(suggested.includes(moderator.user.id), `Expected the site moderator to be suggested.`)
            assert.ok(suggested.includes(stranger.user.id), `Expected User3, who can view a public post, to be suggested.`)
            assert.ok( ! suggested.includes(blocked.user.id), `Expected User4, whom the author blocked, not to be suggested.`)
        })
    })

    // user5, user6 and user7 each comment on user2's public post, so each
    // would be suggested to user1 in a comment on it. Then user1 blocks user5,
    // and user6 blocks user1. Neither of them is a friend of user1's.
    describe('on either side of a block', function() {

        let searcher = null
        let author = null
        let blockedBySearcher = null
        let blockingSearcher = null
        let otherCommenter = null

        let post = null

        before(async function() {
            searcher = await loginAs('user1')
            author = await loginAs('user2')
            blockedBySearcher = await loginAs('user5')
            blockingSearcher = await loginAs('user6')
            otherCommenter = await loginAs('user7')

            await clearRelationships([ searcher, author, blockedBySearcher, blockingSearcher, otherCommenter ])
            await deleteAllPostsForUser(author.session, author.user.id)

            post = await createPost(author.session, author.user.id, { visibility: 'public' })
            await addComment(blockedBySearcher.session, post.id, 'A comment from User5.')
            await addComment(blockingSearcher.session, post.id, 'A comment from User6.')
            await addComment(otherCommenter.session, post.id, 'A comment from User7.')

            await blockUser(searcher.session, searcher.user.id, blockedBySearcher.user.id)
            await blockUser(blockingSearcher.session, blockingSearcher.user.id, searcher.user.id)
        })

        after(async function() {
            await deleteAllPostsForUser(author.session, author.user.id)
            await clearRelationships([ searcher, author, blockedBySearcher, blockingSearcher, otherCommenter ])

            await logout(searcher.session)
            await logout(author.session)
            await logout(blockedBySearcher.session)
            await logout(blockingSearcher.session)
            await logout(otherCommenter.session)
        })

        it(`Should suggest no one on either side of a block with the user, even when they've commented`, async function() {
            const suggested = await getSuggestedIds(searcher, { postId: post.id })

            // User7, with no block, shows that the commenters are suggested.
            assert.ok(suggested.includes(otherCommenter.user.id), `Expected User7, who commented, to be suggested.`)
            assert.ok( ! suggested.includes(blockedBySearcher.user.id), `Expected User5, whom User1 blocked, not to be suggested.`)
            assert.ok( ! suggested.includes(blockingSearcher.user.id), `Expected User6, who blocked User1, not to be suggested.`)
        })
    })

    // user1 is friends with user2, and not with user3.
    describe('in a new feed post', function() {

        let poster = null
        let friend = null
        let stranger = null

        before(async function() {
            poster = await loginAs('user1')
            friend = await loginAs('user2')
            stranger = await loginAs('user3')

            await clearRelationships([ poster, friend, stranger ])
            await makeFriends(poster.session, poster.user.id, friend.session, friend.user.id)
        })

        after(async function() {
            await clearRelationships([ poster, friend, stranger ])

            await logout(poster.session)
            await logout(friend.session)
            await logout(stranger.session)
        })

        it(`Should suggest a user's friends`, async function() {
            const suggested = await getSuggestedIds(poster)

            assert.ok(suggested.includes(friend.user.id), `Expected User2, User1's friend, to be suggested.`)
        })

        it(`Should not suggest someone who isn't the user's friend`, async function() {
            const suggested = await getSuggestedIds(poster)

            assert.ok( ! suggested.includes(stranger.user.id), `Expected User3, who isn't User1's friend, not to be suggested.`)
        })
    })

    // user2 posts in a private group of their own, which user1 isn't in.
    describe('in a comment on a group post', function() {

        let outsider = null
        let groupAdmin = null

        let group = null
        let post = null

        before(async function() {
            outsider = await loginAs('user1')
            groupAdmin = await loginAs('user2')

            group = await createGroup(groupAdmin.session, { type: 'private' })
            post = await createGroupPost(groupAdmin.session, groupAdmin.user.id, group.id, 'private')
        })

        after(async function() {
            await deleteGroup(groupAdmin.session, group.id)

            await logout(outsider.session)
            await logout(groupAdmin.session)
        })

        it(`Should suggest no one to a user who can't view the post`, async function() {
            // The group's admin, who can view it, is suggested the post's
            // author (themselves), which shows the search would find them.
            const suggestedToAdmin = await getSuggestedIds(groupAdmin, { postId: post.id, groupId: group.id })
            assert.ok(suggestedToAdmin.includes(groupAdmin.user.id), `Expected the post's author to be suggested to the group's admin.`)

            const suggested = await getSuggestedIds(outsider, { postId: post.id, groupId: group.id })

            assert.deepEqual(suggested, [], `Expected no suggestions for User1, who isn't in the private group.`)
        })
    })
})
