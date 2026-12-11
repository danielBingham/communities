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

/******************************************************************************
 * Read User: documentation/testing/test-cases/User/read/
 *
 * Every case the integration tests don't cover.
 *
 * Each test is tagged with every suite it's in (see ../../lib/suites.js):
 * all of them 'full-regression', and the Smoke Test's cases 'smoke-test'
 * too.
 ******************************************************************************/

const { describe, it, before, after, afterEach } = require('node:test')
const assert = require('node:assert/strict')

const { loginAs, logout } = require('../../../lib/authentication')
const { patchUser } = require('../../../lib/users')
const { uploadMedia } = require('../../../lib/files')

const { startBrowser, stopBrowser, openAs, cleanUp } = require('../../lib/browser')
const { checkSuite } = require('../../lib/suites')
const { openPage, getAccountMenuButton } = require('../../lib/app')
const userLib = require('../../lib/users')
const mediaLib = require('../../lib/media')

describe('Read User', function() {

    // API sessions, for setting up and cleaning up.
    let profileUser = null

    before(async function() {
        await startBrowser()

        profileUser = await loginAs('user-profile')
    })

    afterEach(async function(t) {
        await cleanUp(t)
        checkSuite(t)
    })

    after(async function() {
        await stopBrowser()

        if ( profileUser ) {
            // Back to the profile the fixture started with.
            await patchUser(profileUser.session, profileUser.user.id, {
                id: profileUser.user.id,
                name: profileUser.fixture.name,
                about: '',
                fileId: null
            })
            await logout(profileUser.session)
        }
    })

    it('As a user, my own profile page shows the fields I have set.', { tags: [ 'full-regression' ] }, async function() {
        const name = 'Test User Profile Read'
        const about = 'A profile to read: its picture, name and about.'
        const image = await uploadMedia(profileUser.session, profileUser.user.id, 'image-1')
        const response = await patchUser(profileUser.session, profileUser.user.id, {
            id: profileUser.user.id,
            name: name,
            about: about,
            fileId: image.id
        })
        assert.equal(response.status, 200)

        // Opened fresh, so the window's session has the profile as it is now.
        const { page } = await openAs('user-profile', { fresh: true })

        // The account menu's "View Profile" opens their own profile.
        await openPage(page, '/')
        await getAccountMenuButton(page).click()
        await page.getByRole('menuitem', { name: 'View Profile', exact: true }).click()
        await page.waitForURL((url) => url.pathname === `/${profileUser.user.username}`)

        const profileLocator = userLib.getProfile(page, profileUser.user)
        await profileLocator.waitFor()
        assert.equal((await userLib.getProfileName(profileLocator).innerText()).trim(), name)
        assert.equal((await userLib.getProfileAbout(profileLocator).innerText()).trim(), about)

        const imageLocator = userLib.getProfileImage(profileLocator)
        await mediaLib.waitForMedia(imageLocator)
        assert.equal(await mediaLib.getFileId(imageLocator), image.id)
    })
})
