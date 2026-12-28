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

const { loginAs } = require('../../../../lib/authentication')
const { createPost } = require('../../../../lib/posts')
const { addComment } = require('../../../../lib/postComments')
const { getNotificationsLinkingTo, waitForNotificationLinkingTo } = require('../../../../lib/notifications')
const { subscribeToPost } = require('../../../../lib/postSubscriptions')
const { blockUser, makeFriends } = require('../../../../lib/relationships')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../../lib/testUsers')

// Who's notified of a new comment. The worker sends them after the request is
// answered: the post's author first, then its subscribers, then anyone
// mentioned, in no particular order. So the tests that check someone ISN'T
// notified mention `last` too, and look once `last` has been notified. When
// the one who isn't notified is mentioned as well, they wait for a second
// comment to reach `last` first.
//
// The friend is the author's friend, and `blocked` has been blocked by the
// commenter.
describe('POST /post/:postId/comments', function() {

    let users = null

    before(async function() {
        await createSuiteUsers({
            'author': { name: 'Test Author' },
            'commenter': { name: 'Test Commenter' },
            'subscriber': { name: 'Test Subscriber' },
            'mentioned': { name: 'Test Mentioned' },
            'friend': { name: 'Test Friend' },
            'blocked': { name: 'Test Blocked' },
            'last': { name: 'Test Last' }
        })
        users = {
            author: await loginAs('author'),
            commenter: await loginAs('commenter'),
            subscriber: await loginAs('subscriber'),
            mentioned: await loginAs('mentioned'),
            friend: await loginAs('friend'),
            blocked: await loginAs('blocked'),
            last: await loginAs('last')
        }
        const { author, commenter, friend, blocked } = users

        await makeFriends(friend.session, friend.user.id, author.session, author.user.id)
        await blockUser(commenter.session, commenter.user.id, blocked.user.id)
    })

    after(async function() {
        await deleteSuiteUsers()
    })

    it(`Should notify the post's author`, async function() {
        const { author, commenter } = users
        const post = await createPost(author.session, author.user.id, { visibility: 'public' })

        const comment = await addComment(commenter.session, post.id, 'Hello, author.')

        const notifications = await waitForNotificationLinkingTo(author.session, comment.id)
        assert.equal(notifications.length, 1)
        assert.equal(notifications[0].type, 'PostComment:create:author')
    })

    it(`Should notify the post's subscribers`, async function() {
        const { author, commenter, subscriber } = users
        const post = await createPost(author.session, author.user.id, { visibility: 'public' })
        await subscribeToPost(subscriber.session, subscriber.user.id, post.id)

        const comment = await addComment(commenter.session, post.id, 'Hello, subscribers.')

        const notifications = await waitForNotificationLinkingTo(subscriber.session, comment.id)
        assert.equal(notifications.length, 1)
        assert.equal(notifications[0].type, 'PostComment:create:subscriber')
    })

    it(`Should notify a user mentioned in the comment`, async function() {
        const { author, commenter, mentioned } = users
        const post = await createPost(author.session, author.user.id, { visibility: 'public' })

        const comment = await addComment(commenter.session, post.id, `Hello, @${mentioned.user.username}.`)

        const notifications = await waitForNotificationLinkingTo(mentioned.session, comment.id)
        assert.equal(notifications.length, 1)
        assert.equal(notifications[0].type, 'PostComment:create:mention')
    })

    it(`Should notify an author who's mentioned only of the mention`, async function() {
        const { author, commenter, last } = users
        const post = await createPost(author.session, author.user.id, { visibility: 'public' })

        const comment = await addComment(commenter.session, post.id,
            `Hello, @${author.user.username} and @${last.user.username}.`)

        await waitForNotificationLinkingTo(last.session, comment.id)
        const notifications = await waitForNotificationLinkingTo(author.session, comment.id)
        assert.equal(notifications.length, 1)
        assert.equal(notifications[0].type, 'PostComment:create:mention')
    })

    it(`Should NOT notify the commenter`, async function() {
        const { author, commenter, last } = users
        const post = await createPost(author.session, author.user.id, { visibility: 'public' })
        await subscribeToPost(commenter.session, commenter.user.id, post.id)

        const comment = await addComment(commenter.session, post.id,
            `Hello, me, @${commenter.user.username}, and @${last.user.username}.`)

        const laterComment = await addComment(commenter.session, post.id, `And again, @${last.user.username}.`)
        await waitForNotificationLinkingTo(last.session, comment.id)
        await waitForNotificationLinkingTo(last.session, laterComment.id)

        const notifications = await getNotificationsLinkingTo(commenter.session, comment.id)
        assert.deepEqual(notifications, [])
    })

    it(`Should NOT notify a subscriber the commenter has blocked`, async function() {
        const { author, commenter, blocked, last } = users
        const post = await createPost(author.session, author.user.id, { visibility: 'public' })
        await subscribeToPost(blocked.session, blocked.user.id, post.id)

        const comment = await addComment(commenter.session, post.id, `Hello, @${last.user.username}.`)

        await waitForNotificationLinkingTo(last.session, comment.id)
        const notifications = await getNotificationsLinkingTo(blocked.session, comment.id)
        assert.deepEqual(notifications, [])
    })

    it(`Should NOT notify a mentioned user who can't see the post`, async function() {
        const { author, friend, mentioned } = users
        const post = await createPost(author.session, author.user.id, { visibility: 'private' })

        // The author stands in for `last`, who can't see the post either.
        const comment = await addComment(friend.session, post.id,
            `Hello, @${mentioned.user.username} and @${author.user.username}.`)
        const laterComment = await addComment(friend.session, post.id, `And again, @${author.user.username}.`)
        await waitForNotificationLinkingTo(author.session, comment.id)
        await waitForNotificationLinkingTo(author.session, laterComment.id)

        const notifications = await getNotificationsLinkingTo(mentioned.session, post.id)
        assert.deepEqual(notifications, [])
    })
})
