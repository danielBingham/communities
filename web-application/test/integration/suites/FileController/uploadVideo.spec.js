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
const { postFile, uploadToFile, waitForProcessing, uploadMedia } = require('../../../lib/files')
const { getMedia, getCorruptedMedia } = require('../../../lib/fixtures/media')

// Processing turns every video into an .mp4, and an upload has to have its
// File's type. This has the right one, without the size of the .mp4 fixture:
// nothing reads its content.
const MP4 = { ...getMedia('mov'), name: 'video-asset.mp4', mimetype: 'video/mp4' }

describe('POST /upload/:id/video', function() {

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

    it(`Should accept an upload to a 'pending' File, but NOT another while it's 'processing'`, async function() {
        const { id } = await postFile(owner.session, owner.user.id, getMedia('mov'))

        const response = await uploadToFile(owner.session, id, getMedia('mov'))
        assert.equal(response.status, 200)
        assert.equal(response.content.entity.state, 'processing')

        assertRefused(await uploadToFile(owner.session, id, getMedia('mov')))

        const file = await waitForProcessing(owner.session, id)
        assert.equal(file.state, 'ready')
    })

    it(`Should NOT accept another upload to a File that's on a post`, async function() {
        const { id } = await uploadMedia(owner.session, owner.user.id, 'mov')
        await createPost(owner.session, owner.user.id, { visibility: 'public', files: [ id ] })
        const original = await readFile(other.session, id)

        assertRefused(await uploadToFile(owner.session, id, MP4))

        assert.deepEqual(await readFile(other.session, id), original)
    })


    it(`Should NOT let another user upload to a 'pending' File`, async function() {
        const { id } = await postFile(owner.session, owner.user.id, getMedia('mov'))

        const response = await uploadToFile(other.session, id, getMedia('mov'))

        assert.equal(response.status, 403)
        assert.equal(response.content.error.type, 'not-authorized')
        // It's still waiting for its owner's upload.
        const accepted = await uploadToFile(owner.session, id, getMedia('mov'))
        assert.equal(accepted.status, 200)
        await waitForProcessing(owner.session, id)
    })

    it(`Should accept only one of several uploads at the same time`, async function() {
        const { id } = await postFile(owner.session, owner.user.id, getMedia('mov'))

        const responses = await Promise.all([ 1, 2, 3 ].map(() => uploadToFile(owner.session, id, getMedia('mov'))))

        assert.deepEqual(responses.map((response) => response.status).sort(), [ 200, 409, 409 ])
        const file = await waitForProcessing(owner.session, id)
        assert.equal(file.state, 'ready')
    })

    it(`Should NOT accept an upload to a File that failed to process, but should accept one to a new File once it's removed`, async function() {
        const { id } = await postFile(owner.session, owner.user.id, getMedia('mov'))
        const uploaded = await uploadToFile(owner.session, id, getCorruptedMedia('mov'), 'video')
        assert.equal(uploaded.status, 200)
        const failed = await waitForProcessing(owner.session, id)
        assert.equal(failed.state, 'error')

        assertRefused(await uploadToFile(owner.session, id, getMedia('mov')))

        const removed = await fetchEndpoint('DELETE', `/file/${encodeURIComponent(id)}`, { session: owner.session })
        assert.equal(removed.status, 200)
        const file = await uploadMedia(owner.session, owner.user.id, 'mov')
        assert.equal(file.state, 'ready')
    })
})
