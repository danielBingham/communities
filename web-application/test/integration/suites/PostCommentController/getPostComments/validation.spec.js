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
const { getPostComments } = require('../../../../lib/postComments')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../../lib/testUsers')

// The post id in the route.
describe('GET /post/:postId/comments', function() {

    let users = null

    before(async function() {
        await createSuiteUsers({
            'viewer': { name: 'Test Viewer' }
        })
        users = {
            viewer: await loginAs('viewer')
        }
    })

    after(async function() {
        await deleteSuiteUsers()
    })

    it(`Should return 404 when the post doesn't exist`, async function() {
        const response = await getPostComments(users.viewer.session, crypto.randomUUID())

        assert.equal(response.status, 404)
        assert.equal(response.content?.error?.type, 'not-found')
    })

    // See documentation/issues/PostComment/bug/
    // malformed-ids-fail-with-a-server-error.md
    it(`Should return 400 when the post id isn't a uuid`, {
        todo: `The id isn't validated, so the database query fails and it answers with a 500.`
    }, async function() {
        const response = await getPostComments(users.viewer.session, 'not-a-uuid')

        assert.equal(response.status, 400)
        assert.equal(response.content?.error?.type, 'invalid')
    })
})
