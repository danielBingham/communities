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
import { makeRequest } from '/state/lib/makeRequest'
import { setRelationsInState } from '/state/lib/relations'

import {
    setContributionsInDictionary,
    setContributionsForUser,
    removeContribution
} from './slice'

/**
 * Store a list response of a user's Contributions.
 *
 * @param {function} dispatch Redux's dispatch.
 * @param {string} userId The user the Contributions belong to.
 * @param {object} response `{ dictionary, list, relations }`.
 */
const setUserContributions = function(dispatch, userId, response) {
    dispatch(setContributionsInDictionary({ dictionary: response.dictionary }))
    dispatch(setContributionsForUser({ userId: userId, list: response.list }))
    dispatch(setRelationsInState(response.relations))
}

/**
 * GET /user/:userId/contributions
 *
 * Get a user's current monthly contributions.  The server also links any
 * contributions made with the user's email that it hadn't linked yet.
 *
 * @param {string} userId The user's id.  Only the current user may ask.
 *
 * @returns {string} A uuid requestId that can be used to track this request.
 */
export const getContributions = function(userId) {
    return function(dispatch, getState) {
        return dispatch(makeRequest('GET', `/user/${encodeURIComponent(userId)}/contributions`, null,
            function(response) {
                setUserContributions(dispatch, userId, response)
            }
        ))
    }
}

/**
 * POST /user/:userId/contribution_links
 *
 * Link the contribution from a Payment Link checkout the user just
 * completed to their account.  Responds with their current contributions.
 *
 * @param {string} userId The user's id.  Only the current user may link.
 * @param {string} checkoutSessionId The `checkout_session_id` Stripe
 * redirected back with.
 *
 * @returns {string} A uuid requestId that can be used to track this request.
 */
export const postContributionLinks = function(userId, checkoutSessionId) {
    return function(dispatch, getState) {
        return dispatch(makeRequest('POST', `/user/${encodeURIComponent(userId)}/contribution_links`, { checkoutSessionId: checkoutSessionId },
            function(response) {
                setUserContributions(dispatch, userId, response)
            }
        ))
    }
}

/**
 * DELETE /user/:userId/contribution/:id
 *
 * Cancel a contribution, immediately.
 *
 * @param {object} contribution The Contribution to cancel.
 *
 * @returns {string} A uuid requestId that can be used to track this request.
 */
export const deleteContribution = function(contribution) {
    return function(dispatch, getState) {
        return dispatch(makeRequest('DELETE', `/user/${encodeURIComponent(contribution.userId)}/contribution/${encodeURIComponent(contribution.id)}`, null,
            function(response) {
                dispatch(removeContribution({ entity: response.entity }))
                dispatch(setRelationsInState(response.relations))
            }
        ))
    }
}

/**
 * POST /user/:userId/contribution/:id/portal_sessions
 *
 * Start a Stripe Customer Portal session for changing a contribution's
 * amount.  Doesn't change any state: read the session's `url` from the
 * request's response body, and send the user there straight away (it's
 * short-lived).
 *
 * @param {object} contribution The Contribution to change.
 *
 * @returns {string} A uuid requestId that can be used to track this request.
 */
export const postContributionPortalSessions = function(contribution) {
    return function(dispatch, getState) {
        return dispatch(makeRequest('POST', `/user/${encodeURIComponent(contribution.userId)}/contribution/${encodeURIComponent(contribution.id)}/portal_sessions`, null))
    }
}
