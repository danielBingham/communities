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

// The assertions the permission suites in this directory share.

const assert = require('node:assert/strict')

const { addComment, getPostComment, patchPostComment } = require('../../../../../lib/postComments')

/**
 * Assert that `user` can comment on `post` and then edit their comment.
 *
 * @param {Object} user As loginAs() returns them.
 * @param {Post} post
 *
 * @returns {Promise<void>}
 */
const assertCanEditOwnComment = async function(user, post) {
    const comment = await addComment(user.session, post.id, 'Before the edit.')

    const response = await patchPostComment(user.session, post.id, comment.id, {
        id: comment.id,
        content: 'After the edit.'
    })

    assert.equal(response.status, 200, `Expected the edit: ${JSON.stringify(response.content)}`)
    assert.equal(response.content?.entity?.id, comment.id)
    assert.equal(response.content?.entity?.content, 'After the edit.')
}

/**
 * Assert that `user` can't edit `comment`, on `post`, which they can see, and that it's
 * left as it was.
 *
 * @param {Object} user As loginAs() returns them.
 * @param {Object} commenter The comment's author, or someone else who can see
 * it, to check on it.
 * @param {Post} post
 * @param {PostComment} comment
 *
 * @returns {Promise<void>}
 */
const assertNotAuthorizedToEdit = async function(user, commenter, post, comment) {
    const response = await patchPostComment(user.session, post.id, comment.id, {
        id: comment.id,
        content: 'Edited by someone else.'
    })

    assert.equal(response.status, 403, `Expected to be refused: ${JSON.stringify(response.content)}`)
    assert.equal(response.content?.error?.type, 'not-authorized')

    const readBack = await getPostComment(commenter.session, post.id, comment.id)
    assert.equal(readBack.status, 200, 'The comment should still be there.')
    assert.equal(readBack.content?.entity?.content, comment.content)
}

/**
 * Assert that `user` can't edit `comment`, on `post`, which they can't see, and that it's
 * left as it was.
 *
 * @param {Object} user As loginAs() returns them.
 * @param {Object} commenter The comment's author, or someone else who can see
 * it, to check on it.
 * @param {Post} post
 * @param {PostComment} comment
 *
 * @returns {Promise<void>}
 */
const assertCannotFindToEdit = async function(user, commenter, post, comment) {
    const response = await patchPostComment(user.session, post.id, comment.id, {
        id: comment.id,
        content: 'Edited by someone else.'
    })

    assert.equal(response.status, 404, `Expected to be refused: ${JSON.stringify(response.content)}`)
    assert.equal(response.content?.error?.type, 'not-found')

    const readBack = await getPostComment(commenter.session, post.id, comment.id)
    assert.equal(readBack.status, 200, 'The comment should still be there.')
    assert.equal(readBack.content?.entity?.content, comment.content)
}

module.exports = {
    assertCanEditOwnComment: assertCanEditOwnComment,
    assertNotAuthorizedToEdit: assertNotAuthorizedToEdit,
    assertCannotFindToEdit: assertCannotFindToEdit
}
