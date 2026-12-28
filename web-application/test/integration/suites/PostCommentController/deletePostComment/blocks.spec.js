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
const { createPost, createGroupPost } = require('../../../../lib/posts')
const { addComment, deletePostComment } = require('../../../../lib/postComments')
const { createGroup, deleteGroup, addConfirmedMember, setGroupMemberRole } = require('../../../../lib/groups')
const { blockUser } = require('../../../../lib/relationships')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../../lib/testUsers')

// Deleting on a post with a block between two of its commenters. The
// commenter has blocked `blocked` and `groupModerator`, who can all see the
// author's posts. The author blocking a commenter is in
// permissions/lostAccess.spec.js.
describe('DELETE /post/:postId/comment/:id', function() {

    let users = null
    let post = null
    let group = null
    let groupPost = null

    before(async function() {
        await createSuiteUsers({
            'author': { name: 'Test Author' },
            'commenter': { name: 'Test Commenter' },
            'blocked': { name: 'Test Blocked' },
            'group-moderator': { name: 'Test Group Moderator' }
        })
        users = {
            author: await loginAs('author'),
            commenter: await loginAs('commenter'),
            blocked: await loginAs('blocked'),
            groupModerator: await loginAs('group-moderator')
        }
        const { author, commenter, blocked, groupModerator } = users

        post = await createPost(author.session, author.user.id, { visibility: 'public' })

        group = await createGroup(author.session, { type: 'private', postPermissions: 'members' })
        await addConfirmedMember(author.session, commenter.session, group.id, commenter.user.id)
        await addConfirmedMember(author.session, groupModerator.session, group.id, groupModerator.user.id)
        await setGroupMemberRole(author.session, group.id, groupModerator.user.id, 'moderator')
        groupPost = await createGroupPost(author.session, author.user.id, group.id, group.type)

        await blockUser(commenter.session, commenter.user.id, blocked.user.id)
        await blockUser(commenter.session, commenter.user.id, groupModerator.user.id)
    })

    after(async function() {
        if ( group !== null ) {
            await deleteGroup(users.author.session, group.id)
        }
        await deleteSuiteUsers()
    })

    it(`Should let a user delete their own comment on a post someone who blocked them has commented on`, async function() {
        const { blocked } = users
        const comment = await addComment(blocked.session, post.id, 'Delete me.')

        const response = await deletePostComment(blocked.session, post.id, comment.id)

        assert.equal(response.status, 200)
    })

    // So blocking a moderator doesn't put a comment out of their reach.
    it(`Should let a Group Moderator delete a comment by someone who has blocked them`, async function() {
        const { commenter, groupModerator } = users
        const comment = await addComment(commenter.session, groupPost.id, 'Delete me.')

        const response = await deletePostComment(groupModerator.session, groupPost.id, comment.id)

        assert.equal(response.status, 200)
    })

    // See documentation/issues/PostComment/bug/
    // edits-and-deletes-reveal-comments-the-user-cant-see.md
    it(`Should tell a user its author has blocked that a comment isn't there`, {
        todo: `It answers with a 403, as for a comment they can see, which says that the comment exists.`
    }, async function() {
        const { commenter, blocked } = users
        const comment = await addComment(commenter.session, post.id, 'Keep me.')

        const response = await deletePostComment(blocked.session, post.id, comment.id)

        assert.equal(response.status, 404)
        assert.equal(response.content?.error?.type, 'not-found')
    })
})
