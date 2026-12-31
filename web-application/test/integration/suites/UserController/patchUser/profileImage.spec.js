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
const { getUser, patchUser } = require('../../../../lib/users')
const { postFile, uploadToFile, waitForProcessing } = require('../../../../lib/files')
const { getMedia } = require('../../../../lib/fixtures/media')

// The user these tests log in as.
before(async function() {
    await createSuiteUsers({
        'user1': { name: 'Test User1' }
    })
})

after(async function() {
    await deleteSuiteUsers()
})

describe('PATCH /user/:id', function() {

    describe('Profile image', function() {

        let user = null

        before(async function() {
            user = await loginAs('user1')
        })

        after(async function() {
            if ( user ) await logout(user.session)
        })

        const assertUnfinished = async function(fileId) {
            const response = await patchUser(user.session, user.user.id, { id: user.user.id, fileId: fileId })
            assert.equal(response.status, 400)
            assert.equal(response.content.error.type, 'invalid')
            assert.match(response.content.error.message, /wait for it to finish/)
        }

        it(`Should reject a fileId that hasn't been uploaded, or is processing, and accept it once it's ready`, async function() {
            const { id } = await postFile(user.session, user.user.id, getMedia('image-1'))
            await assertUnfinished(id)

            const uploaded = await uploadToFile(user.session, id, getMedia('image-1'))
            assert.equal(uploaded.status, 200)
            await assertUnfinished(id)
            const read = await getUser(user.session, user.user.id)
            assert.equal(read.content.entity.fileId, null)

            const file = await waitForProcessing(user.session, id)
            assert.equal(file.state, 'ready')
            const response = await patchUser(user.session, user.user.id, { id: user.user.id, fileId: id })
            assert.equal(response.status, 200)
            assert.equal(response.content.entity.fileId, id)
        })
    })
})
