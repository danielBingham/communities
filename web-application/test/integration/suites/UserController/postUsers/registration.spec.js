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

const { initialize, logout, loginAs, getSessionUser } = require('../../../../lib/authentication')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../../lib/testUsers')
const { addBlocklistDomain, deleteBlocklistDomain } = require('../../../../lib/blocklists')
const { getFixture } = require('../../../../lib/fixtures')
const {
    uniqueEmail,
    uniqueUsername,
    uniquePassword,
    birthdateYearsAgo,
    registerUser,
    inviteUser,
    findUserByEmail,
    deleteUserByEmail
} = require('../../../../lib/users')

// The users these tests log in as, or act on.
before(async function() {
    await createSuiteUsers({
        'user1': { name: 'Test User1' },
        'user2': { name: 'Test User2' },
        'user-banned': { name: 'Test User Banned', status: 'banned' },
        'user-site-admin': { name: 'Test User Site Admin', siteRole: 'admin' }
    })
})

after(async function() {
    await deleteSuiteUsers()
})

// POST /users from a session that isn't logged in registers a new account.
// (From a logged-in session it's an invitation: see invitations.spec.js.)
//
// Each test registers, or tries to register, a new email address, and the
// site admin deletes whatever was made when the file is done.
describe('POST /users (registration)', function() {

    let admin = null
    let blocklistEntry = null

    // The emails each test used, to clean up after.
    const emails = []

    before(async function() {
        admin = await loginAs('user-site-admin')

        const blockedDomain = `communities-test-blocked-${crypto.randomUUID().substring(0, 8)}.com`
        blocklistEntry = await addBlocklistDomain(admin.session, admin.user.id, blockedDomain)
    })

    after(async function() {
        for (const email of emails) {
            await deleteUserByEmail(admin.session, email)
        }
        await deleteBlocklistDomain(admin.session, blocklistEntry.id)

        await logout(admin.session)
    })

    /**
     * What the registration form sends for a new account, with `overrides`
     * replacing or adding fields. The email is recorded for cleanup.
     *
     * @param {string} label    What the account is for, for its email and
     * username.
     * @param {Object} [overrides]
     *
     * @returns {Object}
     */
    const newRegistration = function(label, overrides) {
        const registration = {
            name: 'Test Registration',
            username: uniqueUsername(label),
            email: uniqueEmail(label),
            password: uniquePassword(),
            birthdate: birthdateYearsAgo(30),
            ...overrides
        }
        emails.push(registration.email)
        return registration
    }

    /**
     * Check that the server refused a registration with a 400, and gave
     * `type` among the reasons.
     *
     * @param {Object} response The fetchEndpoint() result.
     * @param {string} type     The reason, such as 'banned' or
     * 'birthdate:missing'.
     */
    const assertRefusedFor = function(response, type) {
        assert.equal(response.status, 400, `Expected 400 but got ${response.status}: ${JSON.stringify(response.content)}`)
        assert.equal(response.content?.error?.type, 'invalid')
        const reasons = response.content.error.all.map((error) => error.type)
        assert.ok(reasons.includes(type), `Expected '${type}' among the reasons, but got ${JSON.stringify(reasons)}.`)
    }

    /**
     * Check that a refused registration left the visitor logged out and made
     * no account with its email.
     *
     * @param {Object} session  The visitor's session.
     * @param {string} email    The email they tried to register.
     */
    const assertNothingKept = async function(session, email) {
        assert.equal(await getSessionUser(session), null, `Expected the visitor not to be logged in.`)
        assert.equal(await findUserByEmail(admin.session, email), null, `Expected no account with ${email}.`)
    }

    it(`Should register a visitor, and log them in as the new, unconfirmed user`, async function() {
        const visitor = await initialize()
        const registration = newRegistration('register')

        const response = await registerUser(visitor, registration)

        assert.equal(response.status, 201, `Expected 201 but got ${response.status}: ${JSON.stringify(response.content)}`)
        const registered = response.content.entity
        assert.equal(registered.email, registration.email)
        assert.equal(registered.username, registration.username)
        assert.equal(registered.status, 'unconfirmed')
        assert.equal(registered.siteRole, 'user')

        const sessionUser = await getSessionUser(visitor)
        assert.equal(sessionUser?.id, registered.id, `Expected the visitor to be logged in as the new user.`)
    })

    it(`Should refuse a visitor under 18, and keep nothing`, async function() {
        const visitor = await initialize()
        const registration = newRegistration('underage', { birthdate: birthdateYearsAgo(17) })

        const response = await registerUser(visitor, registration)

        assert.equal(response.status, 430)
        assert.equal(response.content?.error?.type, 'underage')
        await assertNothingKept(visitor, registration.email)
    })

    it(`Should refuse a visitor who doesn't give their birthdate, and keep nothing`, async function() {
        const visitor = await initialize()
        const registration = newRegistration('no-birthdate')
        delete registration.birthdate

        const response = await registerUser(visitor, registration)

        assertRefusedFor(response, 'birthdate:missing')
        await assertNothingKept(visitor, registration.email)
    })

    // Registering with an email someone invited takes over the invited
    // account, which checks the registration separately.
    it(`Should refuse a visitor who doesn't give their birthdate, registering with an email someone invited`, async function() {
        const inviter = await loginAs('user1')
        const visitor = await initialize()
        const registration = newRegistration('invited-no-birthdate')
        delete registration.birthdate
        try {
            const invitation = await inviteUser(inviter.session, registration.email)
            assert.equal(invitation.status, 201)

            const response = await registerUser(visitor, registration)

            assertRefusedFor(response, 'birthdate:missing')
            assert.equal(await getSessionUser(visitor), null, `Expected the visitor not to be logged in.`)
            const invited = await findUserByEmail(admin.session, registration.email)
            assert.equal(invited?.status, 'invited', `Expected the invited account to still be waiting.`)
        } finally {
            await logout(inviter.session)
        }
    })

    it(`Should refuse to register the email address of a banned user`, async function() {
        const banned = getFixture('user-banned')
        const visitor = await initialize()
        // The banned account's email isn't recorded for cleanup: it's a
        // fixture.
        const registration = {
            name: 'Test Registration',
            username: uniqueUsername('banned'),
            email: banned.email,
            password: uniquePassword(),
            birthdate: birthdateYearsAgo(30)
        }

        const response = await registerUser(visitor, registration)

        assertRefusedFor(response, 'banned')
        assert.equal(await getSessionUser(visitor), null, `Expected the visitor not to be logged in.`)
        const account = await findUserByEmail(admin.session, banned.email)
        assert.equal(account?.id, banned.id)
        assert.equal(account?.status, 'banned')
    })

    it(`Should refuse the email address of an existing account`, async function() {
        const existing = getFixture('user2')
        const visitor = await initialize()
        const registration = {
            name: 'Test Registration',
            username: uniqueUsername('existing'),
            email: existing.email,
            password: uniquePassword(),
            birthdate: birthdateYearsAgo(30)
        }

        const response = await registerUser(visitor, registration)

        assertRefusedFor(response, 'conflict')
        assert.equal(await getSessionUser(visitor), null, `Expected the visitor not to be logged in.`)
        const account = await findUserByEmail(admin.session, existing.email)
        assert.equal(account?.username, existing.username, `Expected the existing account to be unchanged.`)
    })

    it(`Should refuse an email address on a blocklisted domain, and keep nothing`, async function() {
        const visitor = await initialize()
        const registration = newRegistration('blocklisted', {
            email: `communities-test-blocked@${blocklistEntry.domain}`
        })

        const response = await registerUser(visitor, registration)

        assertRefusedFor(response, 'blocked-domain')
        await assertNothingKept(visitor, registration.email)
    })

    it(`Should refuse a username that's reserved for a page, and keep nothing`, async function() {
        const visitor = await initialize()
        // Registering lowercases the username, so this is `admin`.
        const registration = newRegistration('reserved', { username: 'Admin' })

        const response = await registerUser(visitor, registration)

        assertRefusedFor(response, 'username:reserved')
        await assertNothingKept(visitor, registration.email)
    })

    it(`Should refuse a visitor who gives themselves a site role, and keep nothing`, async function() {
        const visitor = await initialize()
        const registration = newRegistration('site-role', { siteRole: 'admin' })

        const response = await registerUser(visitor, registration)

        assertRefusedFor(response, 'siteRole:not-allowed')
        await assertNothingKept(visitor, registration.email)
    })

    it(`Should refuse a visitor who gives themselves a confirmed status, and keep nothing`, async function() {
        const visitor = await initialize()
        const registration = newRegistration('status', { status: 'confirmed' })

        const response = await registerUser(visitor, registration)

        assertRefusedFor(response, 'status:not-allowed')
        await assertNothingKept(visitor, registration.email)
    })
})
