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
import { createSlice } from '@reduxjs/toolkit'

import {
    setInDictionary,
    removeEntity
} from '/state/lib/slice'

/**
 * A user's monthly contributions: their Stripe subscriptions, read live from
 * Stripe by the server (see ContributionController).
 */
const initialState = {
    /**
     * A dictionary of Contributions we've retrieved from the backend, keyed
     * by contribution.id (the Stripe subscription's id).
     *
     * @type {object}
     */
    dictionary: {},

    /**
     * The ids of each user's current Contributions, keyed by userId, from the
     * last time we asked.  A user who isn't here hasn't been asked about yet.
     *
     * @type {Object<string, string[]>}
     */
    byUserId: {}
}

export const ContributionSlice = createSlice({
    name: 'Contribution',
    initialState: initialState,
    reducers: {
        setContributionsInDictionary: setInDictionary,

        /**
         * Replace a user's list of current Contributions.
         *
         * @param {object} action.payload `{ userId, list }`
         */
        setContributionsForUser: function(state, action) {
            state.byUserId[action.payload.userId] = action.payload.list
        },

        /**
         * Remove a Contribution, after cancelling it.
         *
         * @param {object} action.payload `{ entity }`
         */
        removeContribution: function(state, action) {
            removeEntity(state, action)

            const entity = action.payload.entity
            if ( entity.userId in state.byUserId ) {
                state.byUserId[entity.userId] = state.byUserId[entity.userId].filter((id) => id !== entity.id)
            }
        },

        resetContributionSlice: () => initialState
    }
})

export const {
    setContributionsInDictionary, setContributionsForUser,
    removeContribution, resetContributionSlice
} = ContributionSlice.actions

export default ContributionSlice.reducer
