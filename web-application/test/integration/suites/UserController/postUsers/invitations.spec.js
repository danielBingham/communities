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
const { addBlocklistDomain, deleteBlocklistDomain } = require('../../../../lib/blocklists')
const { getFixture } = require('../../../../lib/fixtures')
const { getUserRelationship } = require('../../../../lib/relationships')
const { uniqueEmail, inviteUser, findUserByEmail, deleteUserByEmail } = require('../../../../lib/users')

// The users these tests log in as, or act on.
before(async function() {
    await createSuiteUsers({
        'user1': { name: 'Test User1' },
        'user-banned': { name: 'Test User Banned', status: 'banned' },
        'user-unconfirmed': { name: 'Test User Unconfirmed', status: 'unconfirmed' },
        'user-site-admin': { name: 'Test User Site Admin', siteRole: 'admin' }
    })
})

after(async function() {
    await deleteSuiteUsers()
})

// POST /users from a logged-in session invites someone by email: it makes an
// invited account for the address, with a friend request from the inviter,
// and emails them an invitation. (From a session that isn't logged in it's a
// registration: see registration.spec.js.)
//
// user1 does the inviting. The site admin deletes every invited account when
// the file is done.
describe('POST /users (invitations)', function() {

    let admin = null
    let inviter = null
    let blocklistEntry = null

    // The emails each test used, to clean up after.
    const emails = []

    before(async function() {
        admin = await loginAs('user-site-admin')
        inviter = await loginAs('user1')

        const blockedDomain = `communities-test-blocked-${crypto.randomUUID().substring(0, 8)}.com`
        blocklistEntry = await addBlocklistDomain(admin.session, admin.user.id, blockedDomain)
    })

    after(async function() {
        for (const email of emails) {
            await deleteUserByEmail(admin.session, email)
        }
        await deleteBlocklistDomain(admin.session, blocklistEntry.id)

        await logout(inviter.session)
        await logout(admin.session)
    })

    /**
     * An address nobody has used, recorded for cleanup.
     *
     * @param {string} label    What the invitation is for.
     *
     * @returns {string}
     */
    const newEmail = function(label) {
        const email = uniqueEmail(label)
        emails.push(email)
        return email
    }

    /**
     * Check that the server refused an invitation with a 400, and gave
     * `type` among the reasons.
     *
     * @param {Object} response The fetchEndpoint() result.
     * @param {string} type     The reason, such as 'self-invite'.
     */
    const assertRefusedFor = function(response, type) {
        assert.equal(response.status, 400, `Expected 400 but got ${response.status}: ${JSON.stringify(response.content)}`)
        assert.equal(response.content?.error?.type, 'invalid')
        const reasons = response.content.error.all.map((error) => error.type)
        assert.ok(reasons.includes(type), `Expected '${type}' among the reasons, but got ${JSON.stringify(reasons)}.`)
    }

    it(`Should invite someone by email, with a friend request from the inviter`, async function() {
        const email = newEmail('invite')

        const response = await inviteUser(inviter.session, email)

        assert.equal(response.status, 201, `Expected 201 but got ${response.status}: ${JSON.stringify(response.content)}`)

        const invited = await findUserByEmail(admin.session, email)
        assert.equal(invited?.status, 'invited', `Expected an invited account for ${email}.`)

        const relationship = await getUserRelationship(inviter.session, inviter.user.id, invited.id)
        assert.equal(relationship.status, 200)
        assert.equal(relationship.content?.entity?.userId, inviter.user.id)
        assert.equal(relationship.content?.entity?.relationId, invited.id)
        assert.equal(relationship.content?.entity?.status, 'pending')
    })

    it(`Should refuse to let a user invite their own email address`, async function() {
        const response = await inviteUser(inviter.session, inviter.fixture.email)

        assertRefusedFor(response, 'self-invite')
    })

    it(`Should refuse to invite the email address of a banned user`, async function() {
        const banned = getFixture('user-banned')

        const response = await inviteUser(inviter.session, banned.email)

        assertRefusedFor(response, 'banned')
        const account = await findUserByEmail(admin.session, banned.email)
        assert.equal(account?.status, 'banned')
    })

    it(`Should refuse to invite an email address on a blocklisted domain, and keep nothing`, async function() {
        const email = `communities-test-invited@${blocklistEntry.domain}`
        emails.push(email)

        const response = await inviteUser(inviter.session, email)

        assertRefusedFor(response, 'blocked-domain')
        assert.equal(await findUserByEmail(admin.session, email), null, `Expected no account with ${email}.`)
    })

    it(`Should refuse to let a user who hasn't confirmed their email invite someone, and keep nothing`, async function() {
        const unconfirmed = await loginAs('user-unconfirmed')
        const email = newEmail('invite-unconfirmed')
        try {
            const response = await inviteUser(unconfirmed.session, email)

            assert.equal(response.status, 403, `Expected 403 but got ${response.status}: ${JSON.stringify(response.content)}`)
            assert.equal(response.content?.error?.type, 'not-authorized')
            assert.equal(await findUserByEmail(admin.session, email), null, `Expected no account with ${email}.`)
        } finally {
            await logout(unconfirmed.session)
        }
    })
})
