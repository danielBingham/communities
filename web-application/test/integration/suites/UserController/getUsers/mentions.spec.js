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
const { createPost, deleteAllPostsForUser } = require('../../../../lib/posts')
const { makeFriends, blockUser, clearRelationships } = require('../../../../lib/relationships')
const { getUsers } = require('../../../../lib/users')

// GET /users?mention=...&postId=... suggests the people a user can mention in
// a comment on a post that isn't in a group: the post's author, the people
// who've commented on it, and the user's friends who can view it.
//
// user1 comments on user2's posts. user1's friends are user2, user3 (who
// isn't user2's friend), user4 (whom user2 has blocked) and the site
// moderator (who can view every post).
describe('GET /users?mention', function() {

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

    /**
     * Get the ids of the users suggested to `commenter` for a mention in a
     * comment on `post`. Every fixture's name starts with "Test", so a
     * mention of "Test" matches each of them the query allows.
     *
     * @param {Post} post
     *
     * @returns {Promise<string[]>}
     */
    const getSuggestedIds = async function(post) {
        const response = await getUsers(commenter.session, { mention: 'Test', postId: post.id })
        assert.equal(response.status, 200)
        return response.content.list
    }

    it(`Should suggest only the friends who can view a PRIVATE post: its author's friends, and site moderators`, async function() {
        const suggested = await getSuggestedIds(privatePost)

        assert.ok(suggested.includes(author.user.id), `Expected the post's author to be suggested.`)
        assert.ok(suggested.includes(moderator.user.id), `Expected the site moderator, who can view every post, to be suggested.`)
        assert.ok( ! suggested.includes(stranger.user.id), `Expected User3, who isn't the author's friend, not to be suggested.`)
        assert.ok( ! suggested.includes(blocked.user.id), `Expected User4, whom the author blocked, not to be suggested.`)
    })

    it(`Should suggest the friends who can view a PUBLIC post, but not those in a block with its author`, async function() {
        const suggested = await getSuggestedIds(publicPost)

        assert.ok(suggested.includes(author.user.id), `Expected the post's author to be suggested.`)
        assert.ok(suggested.includes(moderator.user.id), `Expected the site moderator to be suggested.`)
        assert.ok(suggested.includes(stranger.user.id), `Expected User3, who can view a public post, to be suggested.`)
        assert.ok( ! suggested.includes(blocked.user.id), `Expected User4, whom the author blocked, not to be suggested.`)
    })
})
