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
const { addComment, patchPostComment } = require('../../../../lib/postComments')
const { getNotificationsLinkingTo, waitForNotificationLinkingTo } = require('../../../../lib/notifications')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../../lib/testUsers')

// Who's notified when a comment is edited. The worker sends notifications
// after the request is answered, so the test that checks someone ISN'T
// notified waits for the notification of a later comment, then looks.
describe('PATCH /post/:postId/comment/:id', function() {

    let users = null
    let post = null

    before(async function() {
        await createSuiteUsers({
            'author': { name: 'Test Author' },
            'commenter': { name: 'Test Commenter' },
            'mentioned': { name: 'Test Mentioned' }
        })
        users = {
            author: await loginAs('author'),
            commenter: await loginAs('commenter'),
            mentioned: await loginAs('mentioned')
        }
        post = await createPost(users.author.session, users.author.user.id, { visibility: 'public' })
    })

    after(async function() {
        await deleteSuiteUsers()
    })

    it(`Should NOT notify anyone of the comment again`, async function() {
        const { author, commenter, mentioned } = users
        const mention = `Hello, @${mentioned.user.username}.`
        const comment = await addComment(commenter.session, post.id, mention)
        await waitForNotificationLinkingTo(author.session, comment.id)
        await waitForNotificationLinkingTo(mentioned.session, comment.id)

        await patchPostComment(commenter.session, post.id, comment.id, {
            id: comment.id,
            content: `${mention} How are you?`
        })

        const laterComment = await addComment(commenter.session, post.id, mention)
        await waitForNotificationLinkingTo(author.session, laterComment.id)
        await waitForNotificationLinkingTo(mentioned.session, laterComment.id)

        const authorsNotifications = await getNotificationsLinkingTo(author.session, comment.id)
        assert.equal(authorsNotifications.length, 1)
        const mentionedsNotifications = await getNotificationsLinkingTo(mentioned.session, comment.id)
        assert.equal(mentionedsNotifications.length, 1)
    })

    // See documentation/issues/PostComment/bug/
    // mentions-added-in-an-edit-notify-no-one.md
    it(`Should notify a user the edit mentions for the first time`, {
        todo: `Editing a comment sends no notifications, so a mention added in an edit goes unannounced.`
    }, async function() {
        const { commenter, mentioned } = users
        const comment = await addComment(commenter.session, post.id, 'Hello.')

        await patchPostComment(commenter.session, post.id, comment.id, {
            id: comment.id,
            content: `Hello, @${mentioned.user.username}.`
        })

        const notifications = await waitForNotificationLinkingTo(mentioned.session, comment.id)
        assert.equal(notifications.length, 1)
    })
})
