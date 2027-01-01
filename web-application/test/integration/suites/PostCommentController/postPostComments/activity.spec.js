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
const { getPost, createPost } = require('../../../../lib/posts')
const { addComment, postPostComments } = require('../../../../lib/postComments')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../../lib/testUsers')

// Each comment adds one to its post's activity, which "Most Activity" sorts
// feeds by.
describe('POST /post/:postId/comments', function() {

    let users = null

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
        await deleteSuiteUsers()
    })

    it(`Should add one to the post's activity`, async function() {
        const { author, commenter } = users
        const post = await createPost(author.session, author.user.id, { visibility: 'public' })
        const activity = Number(post.activity)

        const response = await postPostComments(commenter.session, post.id, { content: 'Some activity.' })

        assert.equal(response.status, 201)
        assert.equal(Number(response.content.relations.posts[post.id].activity), activity + 1)

        const readBack = await getPost(author.session, post.id)
        assert.equal(Number(readBack.content.entity.activity), activity + 1)
    })

    it(`Should count every comment, including the author's and a user's second`, async function() {
        const { author, commenter } = users
        const post = await createPost(author.session, author.user.id, { visibility: 'public' })
        const activity = Number(post.activity)

        await addComment(commenter.session, post.id, 'One.')
        await addComment(commenter.session, post.id, 'Two.')
        await addComment(author.session, post.id, 'Three.')

        const readBack = await getPost(author.session, post.id)
        assert.equal(Number(readBack.content.entity.activity), activity + 3)
    })

    // See documentation/issues/bug/PostComment/
    // comments-made-or-deleted-at-the-same-moment-miscount-activity.md
    it(`Should count comments made at the same moment`, {
        todo: `Each request reads the activity and writes it back plus one, so they overwrite each other.`
    }, async function() {
        const { author, commenter } = users
        const post = await createPost(author.session, author.user.id, { visibility: 'public' })
        const activity = Number(post.activity)

        await Promise.all([
            addComment(commenter.session, post.id, 'One.'),
            addComment(commenter.session, post.id, 'Two.'),
            addComment(commenter.session, post.id, 'Three.'),
            addComment(commenter.session, post.id, 'Four.'),
            addComment(commenter.session, post.id, 'Five.')
        ])

        const readBack = await getPost(author.session, post.id)
        assert.equal(Number(readBack.content.entity.activity), activity + 5)
    })
})
