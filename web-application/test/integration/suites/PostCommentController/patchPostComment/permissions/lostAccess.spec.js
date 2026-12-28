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

const { loginAs } = require('../../../../../lib/authentication')
const { createGroup, deleteGroup, addConfirmedMember, removeGroupMember, setGroupMemberStatus } = require('../../../../../lib/groups')
const { createPost, createGroupPost, patchPost } = require('../../../../../lib/posts')
const { addComment, getPostComment, patchPostComment } = require('../../../../../lib/postComments')
const { makeFriends, blockUser, clearRelationship } = require('../../../../../lib/relationships')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../../../lib/testUsers')
const { assertCannotFindToEdit } = require('./assertions')

// ============================================================================
// Once a commenter can no longer see the post, they can't edit the comment
// they made on it: the post isn't there for them (404 not-found).
//
// The commenter starts each test with no relationship with the author, and in
// none of the author's groups.
// ============================================================================

describe('PATCH /post/:postId/comment/:id', function() {

    let users = null
    const groups = []

    before(async function() {
        await createSuiteUsers({
            'author': { name: 'Test Author' },
            'commenter': { name: 'Test Commenter' }
        })
        users = {
            author: await loginAs('author'),
            commenter: await loginAs('commenter')
        }
    })

    after(async function() {
        for (const group of groups) {
            await deleteGroup(users.author.session, group.id)
        }
        await deleteSuiteUsers()
    })

    it(`Should NOT let a commenter edit their comment once the post's author has blocked them`, async function() {
        const { author, commenter } = users
        const post = await createPost(author.session, author.user.id, { visibility: 'public' })
        const comment = await addComment(commenter.session, post.id, 'My comment.')

        await blockUser(author.session, author.user.id, commenter.user.id)
        // The block hides the comment from the author too, so they can't
        // check on it until it's lifted.
        const response = await patchPostComment(commenter.session, post.id, comment.id, {
            id: comment.id,
            content: 'After the edit.'
        })
        await clearRelationship(author.session, author.user.id, commenter.session, commenter.user.id)

        assert.equal(response.status, 404)
        assert.equal(response.content?.error?.type, 'not-found')
        const readBack = await getPostComment(author.session, post.id, comment.id)
        assert.equal(readBack.content?.entity?.content, 'My comment.')
    })

    it(`Should NOT let a commenter edit their comment on a PRIVATE post once they aren't friends with its author`, async function() {
        const { author, commenter } = users
        await makeFriends(commenter.session, commenter.user.id, author.session, author.user.id)
        const post = await createPost(author.session, author.user.id, { visibility: 'private' })
        const comment = await addComment(commenter.session, post.id, 'My comment.')

        await clearRelationship(author.session, author.user.id, commenter.session, commenter.user.id)

        await assertCannotFindToEdit(commenter, author, post, comment)
    })

    it(`Should NOT let a commenter edit their comment once a post they could see is made PRIVATE`, async function() {
        const { author, commenter } = users
        const post = await createPost(author.session, author.user.id, { visibility: 'public' })
        const comment = await addComment(commenter.session, post.id, 'My comment.')

        const patchResponse = await patchPost(author.session, post.id, { id: post.id, visibility: 'private' })
        assert.equal(patchResponse.ok, true, JSON.stringify(patchResponse.content))

        await assertCannotFindToEdit(commenter, author, post, comment)
    })

    it(`Should NOT let a commenter edit their comment once they're banned from the post's group`, async function() {
        const { author, commenter } = users
        const group = await createGroup(author.session, { type: 'open', postPermissions: 'members' })
        groups.push(group)
        await addConfirmedMember(author.session, commenter.session, group.id, commenter.user.id)
        const post = await createGroupPost(author.session, author.user.id, group.id, group.type)
        const comment = await addComment(commenter.session, post.id, 'My comment.')

        await setGroupMemberStatus(author.session, group.id, commenter.user.id, 'banned')

        await assertCannotFindToEdit(commenter, author, post, comment)
    })

    it(`Should NOT let a commenter edit their comment once they've left the post's Private Group`, async function() {
        const { author, commenter } = users
        const group = await createGroup(author.session, { type: 'private', postPermissions: 'members' })
        groups.push(group)
        await addConfirmedMember(author.session, commenter.session, group.id, commenter.user.id)
        const post = await createGroupPost(author.session, author.user.id, group.id, group.type)
        const comment = await addComment(commenter.session, post.id, 'My comment.')

        await removeGroupMember(commenter.session, group.id, commenter.user.id)

        await assertCannotFindToEdit(commenter, author, post, comment)
    })
})
