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
const { postFile } = require('../../../lib/files')
const { getMedia } = require('../../../lib/fixtures/media')

describe('POST /files', function() {

    let user = null

    before(async function() {
        await createSuiteUsers({
            'user1': { name: 'Test User1' }
        })
        user = await loginAs('user1')
    })

    after(async function() {
        if ( user ) await logout(user.session)
        await deleteSuiteUsers()
    })

    for (const state of [ undefined, 'pending', 'ready' ]) {
        it(`Should create a 'pending' File when the request ${ state ? `says it's '${state}'` : `doesn't give a state` }`, async function() {
            const response = await postFile(user.session, user.user.id, getMedia('image-1'), { state: state })

            assert.equal(response.status, 200)
            assert.equal(response.content.dictionary[response.id].state, 'pending')
        })
    }
})
