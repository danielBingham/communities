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
const crypto = require('node:crypto')

const { logout, loginAs } = require('../../../lib/authentication')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../lib/testUsers')
const { fetchEndpoint } = require('../../../lib/fetchEndpoint')
const { createPost, deleteAllPostsForUser } = require('../../../lib/posts')
const { patchUser } = require('../../../lib/users')
const { createGroup, deleteGroup, getGroup, patchGroup } = require('../../../lib/groups')
const { postFile, uploadToFile, waitForProcessing, uploadMedia } = require('../../../lib/files')
const { getMedia, getCorruptedMedia } = require('../../../lib/fixtures/media')

describe('POST /upload/:id/image', function() {

    let owner = null
    let other = null

    before(async function() {
        await createSuiteUsers({
            'user1': { name: 'Test User1' },
            'user2': { name: 'Test User2' }
        })
        owner = await loginAs('user1')
        other = await loginAs('user2')
    })

    after(async function() {
        if ( owner ) await deleteAllPostsForUser(owner.session, owner.user.id)
        for (const user of [ owner, other ]) {
            if ( user ) await logout(user.session)
        }
        await deleteSuiteUsers()
    })

    /**
     * Get a File, and a hash of the content it's showing.
     *
     * @param {Object} session A session of a user who can view the File.
     * @param {string} id The File's id.
     *
     * @returns {Promise<Object>} `{ file, hash }`
     */
    const readFile = async function(session, id) {
        const response = await fetchEndpoint('GET', `/file/${encodeURIComponent(id)}`, { session: session })
        assert.equal(response.status, 200)

        const content = await fetch(response.content.sources.full)
        assert.equal(content.status, 200)
        const hash = crypto.createHash('sha256').update(Buffer.from(await content.arrayBuffer())).digest('hex')
        return { file: response.content.entity, hash: hash }
    }

    const assertRefused = function(response) {
        assert.equal(response.status, 409)
        assert.equal(response.content.error.type, 'conflict')
    }

    it(`Should accept an upload to a 'pending' File`, async function() {
        const { id } = await postFile(owner.session, owner.user.id, getMedia('image-1'))

        const response = await uploadToFile(owner.session, id, getMedia('image-1'))

        assert.equal(response.status, 200)
        assert.equal(response.content.entity.state, 'processing')
        const file = await waitForProcessing(owner.session, id)
        assert.equal(file.state, 'ready')
        assert.deepEqual(file.variants, [ '30', '200', '325', '450', '650' ])
    })

    it(`Should NOT accept another upload to a File that's on a post`, async function() {
        const { id } = await uploadMedia(owner.session, owner.user.id, 'image-1')
        await createPost(owner.session, owner.user.id, { visibility: 'public', files: [ id ] })
        const original = await readFile(other.session, id)

        assertRefused(await uploadToFile(owner.session, id, getMedia('image-2')))

        assert.deepEqual(await readFile(other.session, id), original)
    })


    it(`Should NOT accept an upload to a 'pending' File that's a user's profile picture`, async function() {
        const { id } = await postFile(owner.session, owner.user.id, getMedia('image-1'))
        const patched = await patchUser(owner.session, owner.user.id, { id: owner.user.id, fileId: id })
        assert.equal(patched.status, 200)

        assertRefused(await uploadToFile(owner.session, id, getMedia('image-1')))

        const file = await fetchEndpoint('GET', `/file/${encodeURIComponent(id)}`, { session: owner.session })
        assert.equal(file.content.entity.state, 'pending')
        const removed = await patchUser(owner.session, owner.user.id, { id: owner.user.id, fileId: null })
        assert.equal(removed.status, 200)
    })

    it(`Should NOT accept an upload to a 'pending' File that's a group's picture`, async function() {
        const { id } = await postFile(owner.session, owner.user.id, getMedia('image-1'))
        const group = await createGroup(owner.session)
        try {
            const patched = await patchGroup(owner.session, group.id, { id: group.id, fileId: id })
            assert.equal(patched.status, 201)

            assertRefused(await uploadToFile(owner.session, id, getMedia('image-1')))

            const read = await getGroup(owner.session, group.id)
            assert.equal(read.content.entity.fileId, id)
            const file = await fetchEndpoint('GET', `/file/${encodeURIComponent(id)}`, { session: owner.session })
            assert.equal(file.content.entity.state, 'pending')
        } finally {
            await deleteGroup(owner.session, group.id)
        }
    })

    it(`Should NOT let another user upload to a 'pending' File`, async function() {
        const { id } = await postFile(owner.session, owner.user.id, getMedia('image-1'))

        const response = await uploadToFile(other.session, id, getMedia('image-1'))

        assert.equal(response.status, 403)
        assert.equal(response.content.error.type, 'not-authorized')
        // It's still waiting for its owner's upload.
        const accepted = await uploadToFile(owner.session, id, getMedia('image-1'))
        assert.equal(accepted.status, 200)
        await waitForProcessing(owner.session, id)
    })

    it(`Should accept only one of several uploads at the same time`, async function() {
        const { id } = await postFile(owner.session, owner.user.id, getMedia('image-1'))

        const responses = await Promise.all([ 1, 2, 3 ].map(() => uploadToFile(owner.session, id, getMedia('image-1'))))

        assert.deepEqual(responses.map((response) => response.status).sort(), [ 200, 409, 409 ])
        const file = await waitForProcessing(owner.session, id)
        assert.equal(file.state, 'ready')
    })

    it(`Should NOT accept an upload to a File that failed to process, but should accept one to a new File once it's removed`, async function() {
        const { id } = await postFile(owner.session, owner.user.id, getMedia('image-1'))
        const uploaded = await uploadToFile(owner.session, id, getCorruptedMedia('image-1'), 'image')
        assert.equal(uploaded.status, 200)
        const failed = await waitForProcessing(owner.session, id)
        assert.equal(failed.state, 'error')

        assertRefused(await uploadToFile(owner.session, id, getMedia('image-1')))

        const removed = await fetchEndpoint('DELETE', `/file/${encodeURIComponent(id)}`, { session: owner.session })
        assert.equal(removed.status, 200)
        const file = await uploadMedia(owner.session, owner.user.id, 'image-1')
        assert.equal(file.state, 'ready')
    })
})
