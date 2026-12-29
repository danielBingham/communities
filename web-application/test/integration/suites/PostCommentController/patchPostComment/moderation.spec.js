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
const { getPost, createPost, createGroupPost } = require('../../../../lib/posts')
const { addComment, patchPostComment } = require('../../../../lib/postComments')
const { createGroup, deleteGroup, addConfirmedMember } = require('../../../../lib/groups')
const {
    flagBody,
    postGroupModerations,
    flagForGroup,
    getGroupModeration,
    moderateForGroup
} = require('../../../../lib/groupModerations')
const { flagForSite, moderateForSite } = require('../../../../lib/siteModerations')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../../lib/testUsers')

// Editing a comment moderators have looked at. The author is also the admin
// of a group the commenter and the viewer are members of.
describe('PATCH /post/:postId/comment/:id', function() {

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

    it(`Should NOT bring back a comment Site moderators have removed`, async function() {
        const { author, commenter, siteModerator } = users
        const post = await createPost(author.session, author.user.id, { visibility: 'public' })
        const comment = await addComment(commenter.session, post.id, 'Before the edit.')
        const moderation = await flagForSite(author.session, author.user.id, post.id, comment.id)
        await moderateForSite(siteModerator.session, siteModerator.user.id, moderation, 'rejected')

        const response = await patchPostComment(commenter.session, post.id, comment.id, {
            id: comment.id,
            content: 'After the edit.'
        })

        assert.equal(response.status, 200)
        assert.equal(response.content.entity.siteModerationId, moderation.id)
        assert.equal(response.content.relations.siteModerations[moderation.id]?.status, 'rejected')
    })

    it(`Should NOT bring back a comment Group moderators have removed`, async function() {
        const { author, commenter, viewer } = users
        const post = await createGroupPost(author.session, author.user.id, group.id, group.type)
        const comment = await addComment(commenter.session, post.id, 'Before the edit.')
        const moderation = await flagForGroup(viewer.session, viewer.user.id, group.id, post.id, comment.id)
        await moderateForGroup(author.session, author.user.id, moderation, 'rejected')

        const response = await patchPostComment(commenter.session, post.id, comment.id, {
            id: comment.id,
            content: 'After the edit.'
        })

        assert.equal(response.status, 200)
        assert.equal(response.content.entity.groupModerationId, moderation.id)
        const moderationAfter = await getGroupModeration(viewer.session, group.id, moderation.id)
        assert.equal(moderationAfter.content.entity.status, 'rejected')
    })

    it(`Should let a comment Site moderators approved be flagged again once it's edited`, async function() {
        const { author, commenter, viewer, siteModerator } = users
        const post = await createPost(author.session, author.user.id, { visibility: 'public' })
        const comment = await addComment(commenter.session, post.id, 'Before the edit.')
        const moderation = await flagForSite(author.session, author.user.id, post.id, comment.id)
        await moderateForSite(siteModerator.session, siteModerator.user.id, moderation, 'approved')

        const response = await patchPostComment(commenter.session, post.id, comment.id, {
            id: comment.id,
            content: 'After the edit.'
        })
        assert.equal(response.status, 200)
        assert.equal(response.content.entity.siteModerationId, null)
        assert.deepEqual(response.content.relations.siteModerations, {})

        const flagged = await flagForSite(viewer.session, viewer.user.id, post.id, comment.id)
        assert.equal(flagged.status, 'flagged')
        assert.notEqual(flagged.id, moderation.id)
    })

    it(`Should let a comment Group moderators approved be flagged again once it's edited`, async function() {
        const { author, commenter, viewer } = users
        const post = await createGroupPost(author.session, author.user.id, group.id, group.type)
        const comment = await addComment(commenter.session, post.id, 'Before the edit.')
        const moderation = await flagForGroup(viewer.session, viewer.user.id, group.id, post.id, comment.id)
        await moderateForGroup(author.session, author.user.id, moderation, 'approved')

        const response = await patchPostComment(commenter.session, post.id, comment.id, {
            id: comment.id,
            content: 'After the edit.'
        })
        assert.equal(response.status, 200)
        assert.equal(response.content.entity.groupModerationId, null)
        const moderationAfter = await getGroupModeration(viewer.session, group.id, moderation.id)
        assert.equal(moderationAfter.status, 404)

        const body = flagBody(viewer.user.id, group.id, post.id, comment.id)
        const flagResponse = await postGroupModerations(viewer.session, group.id, body)
        assert.equal(flagResponse.status, 201)
        assert.equal(flagResponse.content.entity.status, 'flagged')
    })

    it(`Should leave a comment flagged when it's edited before moderators decide`, async function() {
        const { author, commenter, viewer } = users
        const post = await createGroupPost(author.session, author.user.id, group.id, group.type)
        const comment = await addComment(commenter.session, post.id, 'Before the edit.')
        const siteModeration = await flagForSite(viewer.session, viewer.user.id, post.id, comment.id)
        const groupModeration = await flagForGroup(viewer.session, viewer.user.id, group.id, post.id, comment.id)

        const response = await patchPostComment(commenter.session, post.id, comment.id, {
            id: comment.id,
            content: 'After the edit.'
        })

        assert.equal(response.status, 200)
        assert.equal(response.content.entity.siteModerationId, siteModeration.id)
        assert.equal(response.content.entity.groupModerationId, groupModeration.id)
        assert.equal(response.content.relations.siteModerations[siteModeration.id]?.status, 'flagged')
    })

    it(`Should leave the approval of the comment's post, and of other comments on it`, async function() {
        const { author, commenter, viewer, siteModerator } = users
        const post = await createGroupPost(author.session, author.user.id, group.id, group.type)
        const comment = await addComment(commenter.session, post.id, 'Before the edit.')
        const other = await addComment(commenter.session, post.id, 'Another comment.')

        const approvals = {}
        for (const commentId of [ null, comment.id, other.id ]) {
            const siteModeration = await flagForSite(viewer.session, viewer.user.id, post.id, commentId)
            await moderateForSite(siteModerator.session, siteModerator.user.id, siteModeration, 'approved')
            const groupModeration = await flagForGroup(viewer.session, viewer.user.id, group.id, post.id, commentId)
            await moderateForGroup(author.session, author.user.id, groupModeration, 'approved')
            approvals[commentId ?? post.id] = { site: siteModeration.id, group: groupModeration.id }
        }

        const response = await patchPostComment(commenter.session, post.id, comment.id, {
            id: comment.id,
            content: 'After the edit.'
        })
        assert.equal(response.status, 200)

        const read = await getPost(viewer.session, post.id)
        assert.equal(read.status, 200)
        assert.equal(read.content.entity.siteModerationId, approvals[post.id].site)
        assert.equal(read.content.entity.groupModerationId, approvals[post.id].group)
        const comments = read.content.relations.postComments
        assert.equal(comments[other.id].siteModerationId, approvals[other.id].site)
        assert.equal(comments[other.id].groupModerationId, approvals[other.id].group)
        assert.equal(comments[comment.id].siteModerationId, null)
        assert.equal(comments[comment.id].groupModerationId, null)
    })
})
