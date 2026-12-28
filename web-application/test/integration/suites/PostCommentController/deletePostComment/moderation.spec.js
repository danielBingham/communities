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
const { addComment, deletePostComment, getPostComments } = require('../../../../lib/postComments')
const { createGroup, deleteGroup, addConfirmedMember } = require('../../../../lib/groups')
const { flagForGroup, getGroupModeration, moderateForGroup } = require('../../../../lib/groupModerations')
const { flagForSite, moderateForSite } = require('../../../../lib/siteModerations')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../../lib/testUsers')

// Deleting a comment moderators have looked at. The author is also the admin
// of a group the commenter is a member of.
describe('DELETE /post/:postId/comment/:id', function() {

    let users = null
    let group = null

    before(async function() {
        await createSuiteUsers({
            'author': { name: 'Test Author' },
            'commenter': { name: 'Test Commenter' },
            'site-moderator': { name: 'Test Site Moderator', siteRole: 'moderator' }
        })
        users = {
            author: await loginAs('author'),
            commenter: await loginAs('commenter'),
            siteModerator: await loginAs('site-moderator')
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

    it(`Should let a user delete their comment once Site moderators have removed it`, async function() {
        const { author, commenter, siteModerator } = users
        const post = await createPost(author.session, author.user.id, { visibility: 'public' })
        const comment = await addComment(commenter.session, post.id, 'Removed, then deleted.')
        const moderation = await flagForSite(author.session, author.user.id, post.id, comment.id)
        await moderateForSite(siteModerator.session, siteModerator.user.id, moderation, 'rejected')

        const response = await deletePostComment(commenter.session, post.id, comment.id)

        assert.equal(response.status, 200)
        const list = await getPostComments(author.session, post.id)
        assert.deepEqual(list.content.list, [])
    })

    it(`Should delete a flagged comment's group moderation with it`, async function() {
        const { author, commenter } = users
        const post = await createGroupPost(author.session, author.user.id, group.id, group.type)
        const comment = await addComment(commenter.session, post.id, 'Flagged, then deleted.')
        const moderation = await flagForGroup(author.session, author.user.id, group.id, post.id, comment.id)

        const response = await deletePostComment(commenter.session, post.id, comment.id)

        assert.equal(response.status, 200)
        const moderationResponse = await getGroupModeration(author.session, group.id, moderation.id)
        assert.equal(moderationResponse.status, 404)
    })
})
