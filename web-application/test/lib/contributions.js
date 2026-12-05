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

const { fetchEndpoint } = require('./fetchEndpoint')

// Contributions are gated behind this server feature flag.  The suites that
// use these helpers skip themselves when it isn't enabled.
const CONTRIBUTIONS_FEATURE = 'feat-627-v1-contribution-page'

// Each of these returns the raw response (without throwing on non-2xx) so
// callers can assert on the status.

// GET a user's current contributions.
const getContributions = async function(session, userId) {
    return await fetchEndpoint('GET', `/user/${encodeURIComponent(userId)}/contributions`, { session: session })
}

// POST a Checkout Session to link to a user: `body` is
// `{ checkoutSessionId }`.
const postContributionLinks = async function(session, userId, body) {
    return await fetchEndpoint('POST', `/user/${encodeURIComponent(userId)}/contribution_links`, { session: session, body: body })
}

// DELETE (cancel) one of a user's contributions.
const deleteContribution = async function(session, userId, id) {
    return await fetchEndpoint('DELETE', `/user/${encodeURIComponent(userId)}/contribution/${encodeURIComponent(id)}`, { session: session })
}

// POST to start a Stripe portal session for changing a contribution.
const postContributionPortalSessions = async function(session, userId, id) {
    return await fetchEndpoint('POST', `/user/${encodeURIComponent(userId)}/contribution/${encodeURIComponent(id)}/portal_sessions`, { session: session })
}

// Whether a response says the server couldn't use Stripe: it's turned off
// (COMMUNITIES_STRIPE_SECRET_KEY=disabled, as in .env.local.example) or
// unreachable.  Tests of what happens once a request reaches Stripe skip
// themselves when it does.
const isStripeUnavailable = function(response) {
    return response.status === 503 && response.content?.error?.type === 'stripe-unavailable'
}

module.exports = {
    CONTRIBUTIONS_FEATURE: CONTRIBUTIONS_FEATURE,
    getContributions: getContributions,
    postContributionLinks: postContributionLinks,
    deleteContribution: deleteContribution,
    postContributionPortalSessions: postContributionPortalSessions,
    isStripeUnavailable: isStripeUnavailable
}
