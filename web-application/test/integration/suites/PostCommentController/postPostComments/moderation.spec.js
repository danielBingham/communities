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
const { postPostComments } = require('../../../../lib/postComments')
const { createGroup, deleteGroup, addConfirmedMember } = require('../../../../lib/groups')
const { flagForSite, moderateForSite } = require('../../../../lib/siteModerations')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../../lib/testUsers')

// Commenting on a post moderators have looked at. The author is the admin of
// a group whose posts need approval, and the commenter and `member` are
// members of it.
describe('POST /post/:postId/comments', function() {

    let users = null
    let group = null

    before(async function() {
        await createSuiteUsers({
            'author': { name: 'Test Author' },
            'commenter': { name: 'Test Commenter' },
            'member': { name: 'Test Member' },
            'site-moderator': { name: 'Test Site Moderator', siteRole: 'moderator' }
        })
        users = {
            author: await loginAs('author'),
            commenter: await loginAs('commenter'),
            member: await loginAs('member'),
            siteModerator: await loginAs('site-moderator')
        }
        const { author, commenter, member } = users

        group = await createGroup(author.session, { type: 'private', postPermissions: 'approval' })
        await addConfirmedMember(author.session, commenter.session, group.id, commenter.user.id)
        await addConfirmedMember(author.session, member.session, group.id, member.user.id)
    })

    after(async function() {
        if ( group !== null ) {
            await deleteGroup(users.author.session, group.id)
        }
        await deleteSuiteUsers()
    })

    it(`Should let a user comment on a flagged post`, async function() {
        const { author, commenter } = users
        const post = await createPost(author.session, author.user.id, { visibility: 'public' })
        await flagForSite(commenter.session, commenter.user.id, post.id)

        const response = await postPostComments(commenter.session, post.id, { content: 'A comment.' })

        assert.equal(response.status, 201)
    })

    // See documentation/issues/PostComment/bug/
    // removed-posts-can-be-commented-on-and-read-through-their-comments.md
    it(`Should NOT let a user comment on a post Site moderators have removed`, {
        todo: `GET /post/:id refuses a removed post, but the comment endpoints don't check for it.`
    }, async function() {
        const { author, commenter, siteModerator } = users
        const post = await createPost(author.session, author.user.id, { visibility: 'public' })
        const moderation = await flagForSite(commenter.session, commenter.user.id, post.id)
        await moderateForSite(siteModerator.session, siteModerator.user.id, moderation, 'rejected')

        const response = await postPostComments(commenter.session, post.id, { content: 'A comment.' })

        // As GET /post/:id answers.
        assert.equal(response.status, 403)
        assert.equal(response.content?.error?.type, 'not-authorized')
    })

    // See documentation/issues/GroupPost/bug/
    // pending-posts-can-be-read-by-their-link.md
    it(`Should NOT let another member comment on a pending post`, {
        todo: `canViewPost() doesn't look at whether a group post is pending.`
    }, async function() {
        const { commenter, member } = users
        const post = await createGroupPost(member.session, member.user.id, group.id, group.type)

        const response = await postPostComments(commenter.session, post.id, { content: 'A comment.' })

        assert.equal(response.status, 404)
        assert.equal(response.content?.error?.type, 'not-found')
    })
})
