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

const { initialize, logout, loginAs } = require('../../../lib/authentication')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../lib/testUsers')
const { isFeatureEnabled } = require('../../../lib/system')
const {
    CONTRIBUTIONS_FEATURE,
    postContributionLinks,
    isStripeUnavailable
} = require('../../../lib/contributions')

// The users these tests log in as, or act on.
before(async function() {
    await createSuiteUsers({
        'user1': { name: 'Test User1' },
        'user2': { name: 'Test User2' }
    })
})

after(async function() {
    await deleteSuiteUsers()
})

// A Checkout Session id that's well formed, but doesn't exist.
const MISSING_CHECKOUT_SESSION = 'cs_test_a1integrationTestDoesNotExist0000000000000000000'

describe('POST /user/:userId/contribution_links', function() {

    let enabled = false
    let user1 = null
    let user2 = null

    before(async function() {
        enabled = await isFeatureEnabled(CONTRIBUTIONS_FEATURE)

        user1 = await loginAs('user1')
        user2 = await loginAs('user2')
    })

    after(async function() {
        await logout(user1.session)
        await logout(user2.session)
    })

    it(`Should reject an unauthenticated request`, async function(t) {
        if ( ! enabled ) { t.skip(`${CONTRIBUTIONS_FEATURE} feature is not enabled`); return }

        const session = await initialize()

        const response = await postContributionLinks(session, user1.user.id, { checkoutSessionId: MISSING_CHECKOUT_SESSION })

        assert.equal(response.status, 401)
        assert.equal(response.content?.error?.type, 'not-authenticated')
    })

    it(`Should not let a user link a checkout to another user`, async function(t) {
        if ( ! enabled ) { t.skip(`${CONTRIBUTIONS_FEATURE} feature is not enabled`); return }

        const response = await postContributionLinks(user1.session, user2.user.id, { checkoutSessionId: MISSING_CHECKOUT_SESSION })

        assert.equal(response.status, 404)
        assert.equal(response.content?.error?.type, 'not-found')
    })

    it(`Should require a checkoutSessionId`, async function(t) {
        if ( ! enabled ) { t.skip(`${CONTRIBUTIONS_FEATURE} feature is not enabled`); return }

        const response = await postContributionLinks(user1.session, user1.user.id, {})

        assert.equal(response.status, 400)
        assert.equal(response.content?.error?.type, 'invalid')
    })

    it(`Should reject a checkoutSessionId that isn't a Checkout Session id`, async function(t) {
        if ( ! enabled ) { t.skip(`${CONTRIBUTIONS_FEATURE} feature is not enabled`); return }

        for (const checkoutSessionId of [ 'sub_123', 'cs_test_abc/../../v1/customers', 5 ]) {
            const response = await postContributionLinks(user1.session, user1.user.id, { checkoutSessionId: checkoutSessionId })

            assert.equal(response.status, 400, `${checkoutSessionId} should be rejected.`)
            assert.equal(response.content?.error?.type, 'invalid')
        }
    })

    it(`Should report a Checkout Session that doesn't exist as not found`, async function(t) {
        if ( ! enabled ) { t.skip(`${CONTRIBUTIONS_FEATURE} feature is not enabled`); return }

        const response = await postContributionLinks(user1.session, user1.user.id, { checkoutSessionId: MISSING_CHECKOUT_SESSION })
        if ( isStripeUnavailable(response) ) { t.skip(`Stripe is not configured`); return }

        assert.equal(response.status, 404)
        assert.equal(response.content?.error?.type, 'not-found')
    })
})
