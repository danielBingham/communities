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
    postContributionPortalSessions,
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

// A subscription id that's well formed, but doesn't exist.
const MISSING_SUBSCRIPTION = 'sub_1IntegrationTestDoesNotExist'

describe('POST /user/:userId/contribution/:id/portal_sessions', function() {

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

        const response = await postContributionPortalSessions(session, user1.user.id, MISSING_SUBSCRIPTION)

        assert.equal(response.status, 401)
        assert.equal(response.content?.error?.type, 'not-authenticated')
    })

    it(`Should not let a user change another user's contribution`, async function(t) {
        if ( ! enabled ) { t.skip(`${CONTRIBUTIONS_FEATURE} feature is not enabled`); return }

        const response = await postContributionPortalSessions(user1.session, user2.user.id, MISSING_SUBSCRIPTION)

        assert.equal(response.status, 404)
        assert.equal(response.content?.error?.type, 'not-found')
    })

    it(`Should reject ids that aren't subscription ids`, async function(t) {
        if ( ! enabled ) { t.skip(`${CONTRIBUTIONS_FEATURE} feature is not enabled`); return }

        for (const id of [ 'cus_123', 'sub_', 'not-an-id' ]) {
            const response = await postContributionPortalSessions(user1.session, user1.user.id, id)

            assert.equal(response.status, 400, `${id} should be rejected.`)
            assert.equal(response.content?.error?.type, 'invalid')
        }
    })

    it(`Should report a subscription that doesn't exist as not found`, async function(t) {
        if ( ! enabled ) { t.skip(`${CONTRIBUTIONS_FEATURE} feature is not enabled`); return }

        const response = await postContributionPortalSessions(user1.session, user1.user.id, MISSING_SUBSCRIPTION)
        if ( isStripeUnavailable(response) ) { t.skip(`Stripe is not configured`); return }

        assert.equal(response.status, 404)
        assert.equal(response.content?.error?.type, 'not-found')
    })
})
