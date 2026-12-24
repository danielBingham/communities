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

const { postPostComments } = require('../../../../../lib/postComments')

/**
 * Assert that `user` can comment on `post`.
 *
 * @param {Object} user As loginAs() returns them.
 * @param {Post} post
 *
 * @returns {Promise<void>}
 */
const assertCanComment = async function(user, post) {
    const response = await postPostComments(user.session, post.id, { content: 'Can I comment?' })

    assert.equal(response.status, 201, `Expected the comment to be made: ${JSON.stringify(response.content)}`)
    assert.equal(response.content?.entity?.userId, user.user.id)
    assert.equal(response.content?.entity?.postId, post.id)
}

/**
 * Assert that `user` can't comment on `post`, and is told the post isn't
 * there.
 *
 * @param {Object} user As loginAs() returns them.
 * @param {Post} post
 *
 * @returns {Promise<void>}
 */
const assertCannotComment = async function(user, post) {
    const response = await postPostComments(user.session, post.id, { content: 'Can I comment?' })

    assert.equal(response.status, 404, `Expected the post to be hidden: ${JSON.stringify(response.content)}`)
    assert.equal(response.content?.error?.type, 'not-found')
    assert.equal(response.content?.entity, undefined)
}

module.exports = {
    assertCanComment: assertCanComment,
    assertCannotComment: assertCannotComment
}
