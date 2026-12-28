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
const { addComment, getPostComment } = require('../../../../lib/postComments')
const { createGroup, deleteGroup, addConfirmedMember } = require('../../../../lib/groups')
const { flagForGroup, moderateForGroup } = require('../../../../lib/groupModerations')
const { flagForSite, moderateForSite } = require('../../../../lib/siteModerations')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../../lib/testUsers')

// Reading a comment moderators have looked at. The author is also the admin
// of a group the commenter and the viewer are members of.
describe('GET /post/:postId/comment/:id', function() {

    let users = null
    let group = null

    before(async function() {
        await createSuiteUsers({
            'author': { name: 'Test Author' },
            'commenter': { name: 'Test Commenter' },
            'viewer': { name: 'Test Viewer' },
            'site-moderator': { name: 'Test Site Moderator', siteRole: 'moderator' }
        })
        users = {
            author: await loginAs('author'),
            commenter: await loginAs('commenter'),
            viewer: await loginAs('viewer'),
            siteModerator: await loginAs('site-moderator')
        }
        const { author, commenter, viewer } = users

        group = await createGroup(author.session, { type: 'private', postPermissions: 'members' })
        await addConfirmedMember(author.session, commenter.session, group.id, commenter.user.id)
        await addConfirmedMember(author.session, viewer.session, group.id, viewer.user.id)
    })

    after(async function() {
        if ( group !== null ) {
            await deleteGroup(users.author.session, group.id)
        }
        await deleteSuiteUsers()
    })

    it(`Should return a comment's site moderation with it`, async function() {
        const { author, commenter, viewer } = users
        const post = await createPost(author.session, author.user.id, { visibility: 'public' })
        const comment = await addComment(commenter.session, post.id, 'Flagged for the site.')
        const moderation = await flagForSite(author.session, author.user.id, post.id, comment.id)

        const response = await getPostComment(viewer.session, post.id, comment.id)

        assert.equal(response.status, 200)
        assert.equal(response.content.entity.siteModerationId, moderation.id)
        assert.equal(response.content.relations.siteModerations[moderation.id]?.status, 'flagged')
    })

    // The client loads a group moderation itself, by its id.
    it(`Should return the id of a comment's group moderation`, async function() {
        const { author, commenter, viewer } = users
        const post = await createGroupPost(author.session, author.user.id, group.id, group.type)
        const comment = await addComment(commenter.session, post.id, 'Flagged for the group.')
        const moderation = await flagForGroup(author.session, author.user.id, group.id, post.id, comment.id)

        const response = await getPostComment(viewer.session, post.id, comment.id)

        assert.equal(response.status, 200)
        assert.equal(response.content.entity.groupModerationId, moderation.id)
    })

    // See documentation/issues/Post/bug/
    // the-server-still-sends-the-text-of-removed-posts-and-comments.md
    it(`Should NOT return the text of a comment Site moderators have removed`, {
        todo: `The server still sends the text of removed comments, and leaves the client to hide it.`
    }, async function() {
        const { author, commenter, viewer, siteModerator } = users
        const post = await createPost(author.session, author.user.id, { visibility: 'public' })
        const comment = await addComment(commenter.session, post.id, 'Text Site moderators removed.')
        const moderation = await flagForSite(author.session, author.user.id, post.id, comment.id)
        await moderateForSite(siteModerator.session, siteModerator.user.id, moderation, 'rejected')

        const response = await getPostComment(viewer.session, post.id, comment.id)

        assert.ok( ! JSON.stringify(response.content).includes('Text Site moderators removed.'))
    })

    // See the same issue.
    it(`Should NOT return the text of a comment Group moderators have removed`, {
        todo: `The server still sends the text of removed comments, and leaves the client to hide it.`
    }, async function() {
        const { author, commenter, viewer } = users
        const post = await createGroupPost(author.session, author.user.id, group.id, group.type)
        const comment = await addComment(commenter.session, post.id, 'Text Group moderators removed.')
        const moderation = await flagForGroup(viewer.session, viewer.user.id, group.id, post.id, comment.id)
        await moderateForGroup(author.session, author.user.id, moderation, 'rejected')

        const response = await getPostComment(viewer.session, post.id, comment.id)

        assert.ok( ! JSON.stringify(response.content).includes('Text Group moderators removed.'))
    })

    // See documentation/issues/PostComment/bug/
    // removed-posts-can-be-commented-on-and-read-through-their-comments.md
    it(`Should NOT return a comment on a post Site moderators have removed, or the post`, {
        todo: `GET /post/:id refuses a removed post, but its comments, and the post with them, can still be read.`
    }, async function() {
        const { author, commenter, viewer, siteModerator } = users
        const post = await createPost(author.session, author.user.id, { visibility: 'public' })
        const comment = await addComment(commenter.session, post.id, 'A comment on a removed post.')
        const moderation = await flagForSite(viewer.session, viewer.user.id, post.id)
        await moderateForSite(siteModerator.session, siteModerator.user.id, moderation, 'rejected')

        const response = await getPostComment(viewer.session, post.id, comment.id)

        // As GET /post/:id answers.
        assert.equal(response.status, 403)
        assert.equal(response.content?.error?.type, 'not-authorized')
    })
})
