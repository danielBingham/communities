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

const { logout, loginAs } = require('../../../lib/authentication')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../lib/testUsers')
const { createGroup, deleteGroup } = require('../../../lib/groups')
const { createGroupPost } = require('../../../lib/posts')
const { flagForGroup, getGroupModeration, deleteGroupModeration } = require('../../../lib/groupModerations')

// The users these tests log in as, or act on.
before(async function() {
    await createSuiteUsers({
        'user1': { name: 'Test User1' }
    })
})

after(async function() {
    await deleteSuiteUsers()
})

// A moderation is a record of what was decided, so it can't be deleted:
// DELETE /group/:groupId/moderation/:id isn't implemented, for anyone. User1
// makes the group and flags a post in it, and tries to delete the flag.
describe('DELETE /group/:groupId/moderation/:id', function() {

    let admin = null
    let group = null

    before(async function() {
        admin = await loginAs('user1')
        group = await createGroup(admin.session, { type: 'open' })
    })

    after(async function() {
        if ( group ) await deleteGroup(admin.session, group.id)
        if ( admin ) await logout(admin.session)
    })

    it(`Should refuse to delete a moderation, even for the group's admin`, async function() {
        const post = await createGroupPost(admin.session, admin.user.id, group.id, 'open', { content: 'A flagged post.' })
        const moderation = await flagForGroup(admin.session, admin.user.id, group.id, post.id)

        const response = await deleteGroupModeration(admin.session, group.id, moderation.id)

        assert.equal(response.status, 501)
        assert.equal(response.content?.error?.type, 'not-implemented')
        const read = await getGroupModeration(admin.session, group.id, moderation.id)
        assert.equal(read.status, 200)
        assert.equal(read.content?.entity?.status, 'flagged')
    })
})
