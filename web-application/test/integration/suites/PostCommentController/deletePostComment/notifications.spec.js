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
const { createGroupPost } = require('../../../../lib/posts')
const { addComment, deletePostComment } = require('../../../../lib/postComments')
const { createGroup, deleteGroup, addConfirmedMember } = require('../../../../lib/groups')
const { waitForNotificationLinkingTo } = require('../../../../lib/notifications')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../../lib/testUsers')

// Who's notified when a group's moderators delete a comment. The author wrote
// the post and is the group's admin, and the commenter is a member.
describe('DELETE /post/:postId/comment/:id', function() {

    let users = null
    let group = null

    before(async function() {
        await createSuiteUsers({
            'author': { name: 'Test Author' },
            'commenter': { name: 'Test Commenter' }
        })
        users = {
            author: await loginAs('author'),
            commenter: await loginAs('commenter')
        }
        const { author, commenter } = users

        group = await createGroup(author.session, { type: 'private', postPermissions: 'members' })
        await addConfirmedMember(author.session, commenter.session, group.id, commenter.user.id)
    })

    after(async function() {
        if ( group !== null ) {
            await deleteGroup(users.author.session, group.id)
        }
        await deleteSuiteUsers()
    })

    // See documentation/issues/PostComment/bug/
    // no-one-is-told-when-a-group-moderator-deletes-their-comment.md
    it(`Should notify the comment's author when a moderator deletes it`, {
        todo: `The controller sends 'Group:post:comment:deleted', which the worker has no definition for.`
    }, async function() {
        const { author, commenter } = users
        const post = await createGroupPost(author.session, author.user.id, group.id, group.type)
        const comment = await addComment(commenter.session, post.id, 'Delete me.')

        const response = await deletePostComment(author.session, post.id, comment.id)
        assert.equal(response.status, 200)

        // Nothing else notifies the commenter about the post.
        const notifications = await waitForNotificationLinkingTo(commenter.session, post.id)
        assert.equal(notifications.length, 1)
    })
})
