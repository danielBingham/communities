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
 * The feed posts and users the PostComment permission matrices are written
 * against (documentation/testing/test-cases/PostComment/{create,read,update,
 * delete}/permissions.md), shared by each action's permissions/feedPosts
 * suite. Every suite makes its own:
 *
 *   author         Wrote the PUBLIC and the PRIVATE post, and a comment on
 *                  each.
 *   friend         The author's confirmed friend.
 *   stranger       Has no relationship with the author.
 *   requester      Has sent the author a friend request they haven't answered.
 *   blocked        Blocked by the author.
 *   blocker        Has blocked the author.
 *   siteModerator  A site moderator, with no relationship with the author.
 *   unconfirmed    Hasn't confirmed their email address.
 *
 * Not a spec: the suites require it.
 ******************************************************************************/

const { loginAs } = require('../../../lib/authentication')
const { createPost } = require('../../../lib/posts')
const { addComment } = require('../../../lib/postComments')
const { sendFriendRequest, makeFriends, blockUser } = require('../../../lib/relationships')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../lib/testUsers')

/**
 * Make the matrix's users, posts and comments, through the API.
 *
 * @returns {Promise<Object>} `{ users, posts, comments }`: the users by role,
 * as loginAs() returns them, and the posts and the author's comment
 * on each, under `public` and `private`.
 */
const createFeedMatrix = async function() {
    await createSuiteUsers({
        'author': { name: 'Test Author' },
        'friend': { name: 'Test Friend' },
        'stranger': { name: 'Test Stranger' },
        'requester': { name: 'Test Requester' },
        'blocked': { name: 'Test Blocked' },
        'blocker': { name: 'Test Blocker' },
        'site-moderator': { name: 'Test Site Moderator', siteRole: 'moderator' },
        'unconfirmed': { name: 'Test Unconfirmed', status: 'unconfirmed' }
    })
    const users = {
        author: await loginAs('author'),
        friend: await loginAs('friend'),
        stranger: await loginAs('stranger'),
        requester: await loginAs('requester'),
        blocked: await loginAs('blocked'),
        blocker: await loginAs('blocker'),
        siteModerator: await loginAs('site-moderator'),
        unconfirmed: await loginAs('unconfirmed')
    }
    const { author, friend, requester, blocked, blocker } = users

    await makeFriends(friend.session, friend.user.id, author.session, author.user.id)
    await sendFriendRequest(requester.session, requester.user.id, author.user.id)
    await blockUser(author.session, author.user.id, blocked.user.id)
    await blockUser(blocker.session, blocker.user.id, author.user.id)

    const publicPost = await createPost(author.session, author.user.id, { visibility: 'public' })
    const privatePost = await createPost(author.session, author.user.id, { visibility: 'private' })

    const publicComment = await addComment(author.session, publicPost.id, 'A comment on a PUBLIC post.')
    const privateComment = await addComment(author.session, privatePost.id, 'A comment on a PRIVATE post.')

    return {
        users: users,
        posts: { public: publicPost, private: privatePost },
        comments: { public: publicComment, private: privateComment }
    }
}

/**
 * Delete the matrix's users, and their posts and comments with them. It's safe
 * to call when createFeedMatrix() failed.
 *
 * @returns {Promise<void>}
 */
const deleteFeedMatrix = async function() {
    await deleteSuiteUsers()
}

module.exports = {
    createFeedMatrix: createFeedMatrix,
    deleteFeedMatrix: deleteFeedMatrix
}
