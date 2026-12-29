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

const { getPostComment } = require('../../../../../lib/postComments')

/**
 * Assert that `user` can read `comment`, on `post`.
 *
 * @param {Object} user As loginAs() returns them.
 * @param {Post} post
 * @param {PostComment} comment
 *
 * @returns {Promise<void>}
 */
const assertCanReadComment = async function(user, post, comment) {
    const response = await getPostComment(user.session, post.id, comment.id)

    assert.equal(response.status, 200, `Expected the comment: ${JSON.stringify(response.content)}`)
    assert.equal(response.content?.entity?.id, comment.id)
    assert.equal(response.content?.entity?.content, comment.content)
}

/**
 * Assert that `user` can't read `comment`, on `post`, and is told it isn't
 * there.
 *
 * @param {Object} user As loginAs() returns them.
 * @param {Post} post
 * @param {PostComment} comment
 *
 * @returns {Promise<void>}
 */
const assertCannotReadComment = async function(user, post, comment) {
    const response = await getPostComment(user.session, post.id, comment.id)

    assert.equal(response.status, 404, `Expected the comment to be hidden: ${JSON.stringify(response.content)}`)
    assert.equal(response.content?.error?.type, 'not-found')
    assert.equal(response.content?.entity, undefined)
}

module.exports = {
    assertCanReadComment: assertCanReadComment,
    assertCannotReadComment: assertCannotReadComment
}
