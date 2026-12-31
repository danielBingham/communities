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
const { createSuiteUsers, deleteSuiteUsers, createTestUsers } = require('../../../../lib/testUsers')
const { getUser, patchUser } = require('../../../../lib/users')
const { uploadMedia } = require('../../../../lib/files')
const {
    postSiteModerations,
    getSiteModeration,
    flagProfileForSite,
    moderateForSite
} = require('../../../../lib/siteModerations')
const { isFeatureEnabled } = require('../../../../lib/system')

// Profiles can only be flagged behind this flag. The tests skip themselves when
// it's off.
const FLAG_PROFILES_FEATURE = 'feat-408-flag-profiles-and-groups'

// The users these tests log in as. Each test makes the user whose profile is
// moderated.
before(async function() {
    await createSuiteUsers({
        'user1': { name: 'Test User1' },
        'user-site-moderator': { name: 'Test User Site Moderator', siteRole: 'moderator' },
        'user-site-admin': { name: 'Test User Site Admin', siteRole: 'admin' }
    })
})

after(async function() {
    await deleteSuiteUsers()
})

describe('PATCH /user/:id', function() {

    // Editing a profile that site moderators have looked at. An edit clears
    // their approval, and nothing else that's saved through this endpoint
    // does.
    describe('Moderation', function() {

        let flagProfilesEnabled = false
        let viewer = null
        let siteModerator = null
        let admin = null

        before(async function() {
            flagProfilesEnabled = await isFeatureEnabled(FLAG_PROFILES_FEATURE)
            viewer = await loginAs('user1')
            siteModerator = await loginAs('user-site-moderator')
            admin = await loginAs('user-site-admin')
        })

        after(async function() {
            for (const user of [ viewer, siteModerator, admin ]) {
                if ( user ) await logout(user.session)
            }
        })

        /**
         * Make a user for one test, with their profile flagged by the viewer
         * and, unless it's left flagged, decided on by the site moderator. They
         * have an `about`, so that the test can change it.
         *
         * @param {TestContext} t The test's context: the user is deleted, and
         * their session with them, when it ends.
         * @param {string} status 'flagged', 'approved' or 'rejected'.
         *
         * @returns {Promise<Object>} loginAs()'s `{ session, user, fixture }`,
         * and the profile's `moderation`.
         */
        const createModeratedUser = async function(t, status) {
            await createTestUsers(t, { 'user-moderated': { name: 'Test User Moderated' } })
            const author = await loginAs('user-moderated')

            const response = await patchUser(author.session, author.user.id, { id: author.user.id, about: 'Before the edit.' })
            assert.equal(response.status, 200)

            const moderation = await flagProfileForSite(viewer.session, viewer.user.id, author.user.id)
            if ( status !== 'flagged' ) {
                await moderateForSite(siteModerator.session, siteModerator.user.id, moderation, status)
            }
            return { ...author, user: response.content.entity, moderation: moderation }
        }

        /**
         * Send a patch of a user's own, and check that it was accepted.
         *
         * @param {Object} author From createModeratedUser().
         * @param {Object} fields The fields to send, besides the id.
         *
         * @returns {Promise<User>} The user, as the response has them.
         */
        const edit = async function(author, fields) {
            const response = await patchUser(author.session, author.user.id, { id: author.user.id, ...fields })
            assert.equal(response.status, 200, `Expected 200 but got ${response.status}: ${JSON.stringify(response.content)}`)
            return response.content.entity
        }

        /**
         * Check that a profile's approval is gone, and it can be flagged again.
         *
         * @param {Object} author From createModeratedUser().
         */
        const assertCanBeFlaggedAgain = async function(author) {
            const read = await getUser(viewer.session, author.user.id)
            assert.equal(read.status, 200)
            assert.equal(read.content.entity.siteModerationId, null)
            const before = await getSiteModeration(viewer.session, author.moderation.id)
            assert.equal(before.status, 404)

            const flagged = await flagProfileForSite(viewer.session, viewer.user.id, author.user.id)
            assert.equal(flagged.status, 'flagged')
            assert.notEqual(flagged.id, author.moderation.id)
        }

        /**
         * Check that a profile has the moderation it had, and can't be flagged
         * again.
         *
         * @param {Object} author From createModeratedUser().
         * @param {string} status The status it should still have.
         */
        const assertStillModerated = async function(author, status) {
            const read = await getSiteModeration(siteModerator.session, author.moderation.id)
            assert.equal(read.status, 200)
            assert.equal(read.content.entity.status, status)
            assert.equal(read.content.relations.users[author.user.id]?.siteModerationId, author.moderation.id)

            const flagged = await postSiteModerations(viewer.session, {
                userId: viewer.user.id,
                status: 'flagged',
                userProfileId: author.user.id
            })
            assert.equal(flagged.status, 409)
        }

        for (const [ field, value ] of [ [ 'name', 'Test User Renamed' ], [ 'about', 'After the edit.' ] ]) {
            it(`Should let an approved profile be flagged again once its '${field}' is edited`, async function(t) {
                if ( ! flagProfilesEnabled ) { t.skip(`${FLAG_PROFILES_FEATURE} feature is not enabled`); return }
                const author = await createModeratedUser(t, 'approved')

                const entity = await edit(author, { [field]: value })

                assert.equal(entity[field], value)
                assert.equal(entity.siteModerationId, null)
                await assertCanBeFlaggedAgain(author)
            })
        }

        it(`Should let an approved profile be flagged again once its picture is added, replaced or removed`, async function(t) {
            if ( ! flagProfilesEnabled ) { t.skip(`${FLAG_PROFILES_FEATURE} feature is not enabled`); return }
            const author = await createModeratedUser(t, 'approved')
            const pictures = [
                (await uploadMedia(author.session, author.user.id, 'image-1')).id,
                (await uploadMedia(author.session, author.user.id, 'image-2')).id,
                null
            ]

            for (const fileId of pictures) {
                const entity = await edit(author, { fileId: fileId })

                assert.equal(entity.fileId, fileId)
                assert.equal(entity.siteModerationId, null)
                const moderation = await flagProfileForSite(viewer.session, viewer.user.id, author.user.id)
                await moderateForSite(siteModerator.session, siteModerator.user.id, moderation, 'approved')
            }
        })

        it(`Should let an approved profile be flagged again once a site admin edits it`, async function(t) {
            if ( ! flagProfilesEnabled ) { t.skip(`${FLAG_PROFILES_FEATURE} feature is not enabled`); return }
            const author = await createModeratedUser(t, 'approved')

            const response = await patchUser(admin.session, author.user.id, { id: author.user.id, about: 'After the edit.' })

            assert.equal(response.status, 200)
            await assertCanBeFlaggedAgain(author)
        })

        it(`Should let an approved profile be flagged again when settings are sent along with an edit to it`, async function(t) {
            if ( ! flagProfilesEnabled ) { t.skip(`${FLAG_PROFILES_FEATURE} feature is not enabled`); return }
            const author = await createModeratedUser(t, 'approved')

            await edit(author, { settings: author.user.settings, about: 'After the edit.' })

            await assertCanBeFlaggedAgain(author)
        })

        it(`Should keep a profile's approval when only settings, notices or privacy are saved`, async function(t) {
            if ( ! flagProfilesEnabled ) { t.skip(`${FLAG_PROFILES_FEATURE} feature is not enabled`); return }
            const author = await createModeratedUser(t, 'approved')

            await edit(author, { settings: { ...author.user.settings, showInfo: true } })
            await edit(author, { notices: { ...author.user.notices, test: true } })
            const entity = await edit(author, { privacyViewFriends: 'friends' })

            assert.equal(entity.siteModerationId, author.moderation.id)
            await assertStillModerated(author, 'approved')
        })

        it(`Should keep a profile's approval when it's sent again unchanged, as the profile form does`, async function(t) {
            if ( ! flagProfilesEnabled ) { t.skip(`${FLAG_PROFILES_FEATURE} feature is not enabled`); return }
            const author = await createModeratedUser(t, 'approved')
            const { fileId, name, about } = author.user

            await edit(author, { fileId: fileId, name: name, about: about })

            await assertStillModerated(author, 'approved')
        })

        it(`Should keep the approval of a profile with no 'about' when the form sends it empty`, async function(t) {
            if ( ! flagProfilesEnabled ) { t.skip(`${FLAG_PROFILES_FEATURE} feature is not enabled`); return }
            await createTestUsers(t, { 'user-moderated': { name: 'Test User Moderated' } })
            const author = await loginAs('user-moderated')
            assert.ok(! author.user.about, `Expected a new user to have no 'about'.`)
            author.moderation = await flagProfileForSite(viewer.session, viewer.user.id, author.user.id)
            await moderateForSite(siteModerator.session, siteModerator.user.id, author.moderation, 'approved')

            await edit(author, { fileId: null, name: author.user.name, about: '' })

            await assertStillModerated(author, 'approved')
        })

        it(`Should keep a profile's approval when an edit to it is refused`, async function(t) {
            if ( ! flagProfilesEnabled ) { t.skip(`${FLAG_PROFILES_FEATURE} feature is not enabled`); return }
            const author = await createModeratedUser(t, 'approved')

            const response = await patchUser(author.session, author.user.id, { id: author.user.id, about: 'a'.repeat(1025) })

            assert.equal(response.status, 400)
            await assertStillModerated(author, 'approved')
        })

        it(`Should leave a profile flagged when it's edited before moderators decide`, async function(t) {
            if ( ! flagProfilesEnabled ) { t.skip(`${FLAG_PROFILES_FEATURE} feature is not enabled`); return }
            const author = await createModeratedUser(t, 'flagged')

            await edit(author, { about: 'After the edit.' })

            await assertStillModerated(author, 'flagged')
        })

        it(`Should NOT bring back a profile moderators have removed`, async function(t) {
            if ( ! flagProfilesEnabled ) { t.skip(`${FLAG_PROFILES_FEATURE} feature is not enabled`); return }
            const author = await createModeratedUser(t, 'rejected')

            await edit(author, { about: 'After the edit.' })

            await assertStillModerated(author, 'rejected')
            const read = await getUser(viewer.session, author.user.id)
            assert.equal(read.status, 403)
        })
    })
})
