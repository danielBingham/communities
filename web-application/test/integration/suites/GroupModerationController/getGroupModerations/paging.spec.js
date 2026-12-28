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

const { logout, loginAs } = require('../../../../lib/authentication')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../../lib/testUsers')
const {
    createGroup,
    deleteGroup,
    addConfirmedMember
} = require('../../../../lib/groups')
const { createGroupPost } = require('../../../../lib/posts')
const { flagForGroup, getGroupModerations } = require('../../../../lib/groupModerations')

// The users these tests log in as, or act on.
before(async function() {
    await createSuiteUsers({
        'user1': { name: 'Test User1' },
        'user3': { name: 'Test User3' },
        'user7': { name: 'Test User7' }
    })
})

after(async function() {
    await deleteSuiteUsers()
})

// ============================================================================
// Paging a group's moderation queue.
//
// The queue lists a group's moderations 20 to a page, oldest first, and
// `page` picks the page. The group is Open, with User1 as its admin and User3
// as a member, who has made 21 posts in it, each flagged by User7: a full
// page, and one more.
//
// Who may list the queue, and the rest of its query, aren't covered here
// yet.
// ============================================================================

describe('GET /group/:groupId/moderations', function() {

    const PAGE_SIZE = 20

    let admin = null
    let author = null
    let flagger = null

    let group = null

    // The moderations, oldest first.
    const moderations = []

    before(async function() {
        admin = await loginAs('user1')
        author = await loginAs('user3')
        flagger = await loginAs('user7')

        group = await createGroup(admin.session, { type: 'open' })
        await addConfirmedMember(admin.session, author.session, group.id, author.user.id)

        for (let index = 0; index <= PAGE_SIZE; index++) {
            const post = await createGroupPost(author.session, author.user.id, group.id, 'open', {
                content: `A post to flag, ${index + 1}.`
            })
            const moderation = await flagForGroup(flagger.session, flagger.user.id, group.id, post.id)
            moderations.push(moderation)
        }
    })

    after(async function() {
        if ( group ) {
            await deleteGroup(admin.session, group.id)
        }

        for (const user of [ admin, author, flagger ]) {
            if ( user ) await logout(user.session)
        }
    })

    /**
     * Fetch a page of the group's moderation queue as its admin, and get the
     * ids it lists, in its order, and its meta.
     *
     * @param {Object} [query] The queue's query parameters.
     *
     * @returns {Promise<{ ids: string[], meta: Object }>}
     */
    const listModerations = async function(query = {}) {
        const response = await getGroupModerations(admin.session, group.id, query)
        assert.equal(response.status, 200, `GET /group/:groupId/moderations failed: ${JSON.stringify(response.content)}`)
        return { ids: response.content.list, meta: response.content.meta }
    }

    /**
     * The ids of the moderations on the first page: the oldest 20.
     *
     * @returns {string[]}
     */
    const getFirstPageIds = function() {
        const firstPage = moderations.slice(0, PAGE_SIZE)
        return firstPage.map((moderation) => moderation.id)
    }

    it('Should list the first page when no page is given', async function() {
        const { ids, meta } = await listModerations()

        assert.deepEqual(ids, getFirstPageIds())
        assert.equal(Number(meta.count), PAGE_SIZE + 1)
        assert.equal(meta.page, 1)
        assert.equal(meta.pageSize, PAGE_SIZE)
        assert.equal(meta.numberOfPages, 2)
    })

    it('Should list the page asked for', async function() {
        const { ids, meta } = await listModerations({ page: 2 })

        assert.deepEqual(ids, [ moderations[PAGE_SIZE].id ])
        assert.equal(Number(meta.count), PAGE_SIZE + 1)
        assert.equal(meta.page, 2)
        assert.equal(meta.numberOfPages, 2)
    })

    it('Should list nothing past the last page', async function() {
        const { ids, meta } = await listModerations({ page: 3 })

        assert.deepEqual(ids, [])
        assert.equal(meta.page, 3)
    })

    it('Should list the first page for a page that is not a positive number', async function() {
        for (const page of [ 0, -1, 'second' ]) {
            const { ids, meta } = await listModerations({ page: page })

            assert.deepEqual(ids, getFirstPageIds(), `For page '${page}'.`)
            assert.equal(meta.page, 1, `For page '${page}'.`)
        }
    })
})
