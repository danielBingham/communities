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
import { useState, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'

import logger from '/logger'

import { isLocalStorageAvailable } from '/lib/localStorage'

import { useFeature } from '/lib/hooks/feature'
import { useRequest } from '/lib/hooks/useRequest'
import { getContributions } from '/state/Contribution'
import { deleteUser } from '/state/User'
import { reset } from '/state/system'

import AreYouSure from '/components/AreYouSure'
import { formatContributionAmount } from '/components/contribution/CurrentContribution'
import Button from '/components/ui/Button'
import { RequestErrorModal } from '/components/errors/RequestError'

import './UserAccountDangerZoneView.css'

const UserAccountDangerZoneView = function() {

    const [ areYouSure, setAreYouSure ] = useState(false)

    const [ request, makeRequest ] = useRequest()
    const [ contributionsRequest, makeContributionsRequest ] = useRequest()

    const hasContributionLookup = useFeature('feat-627-v1-contribution-page')

    const currentUser = useSelector((state) => state.authentication.currentUser)
    const contributionIds = useSelector((state) => currentUser ? state.Contribution.byUserId[currentUser.id] : undefined)
    const contributionDictionary = useSelector((state) => state.Contribution.dictionary)

    const dispatch = useDispatch()

    // Deleting their account cancels their monthly contributions, so check
    // for them before asking whether they're sure.
    const confirmDelete = function() {
        if ( hasContributionLookup ) {
            makeContributionsRequest(getContributions(currentUser.id))
        }
        setAreYouSure(true)
    }

    const deleteCurrentUser = function() {
        setAreYouSure(false)
        makeRequest(deleteUser(currentUser))
    }

    let contributionNotice = null
    if ( hasContributionLookup ) {
        if ( contributionsRequest?.state === 'pending' ) {
            contributionNotice = ( <p>Checking for a monthly contribution...</p> )
        } else if ( contributionsRequest?.state === 'failed' ) {
            contributionNotice = ( <p>If you have a monthly contribution, it will be cancelled when your account is deleted.</p> )
        } else if ( contributionsRequest?.state === 'fulfilled' && contributionIds !== undefined ) {
            const contributions = contributionIds
                .map((id) => contributionDictionary[id])
                .filter((contribution) => contribution !== undefined)

            if ( contributions.length > 0 ) {
                const amounts = contributions.map((contribution) => `${formatContributionAmount(contribution)} / month`).join(', ')
                contributionNotice = contributions.length === 1
                    ? ( <p>You have a monthly contribution ({ amounts }).  It will be cancelled when your account is deleted.</p> )
                    : ( <p>You have monthly contributions ({ amounts }).  They will be cancelled when your account is deleted.</p> )
            }
        }
    }

    useEffect(function() {
        if ( request && request.state == 'fulfilled') {

            if ( isLocalStorageAvailable() ) {
                try {
                    // Clear local storage so their drafts don't carry over to another
                    // login session.
                    localStorage.clear()
                } catch (error) {
                    logger.error(error)
                }
            }

            dispatch(reset())

            // As soon as we reset the redux store, we need to redirect to
            // the home page.  We don't want to go through anymore render
            // cycles because that could have undefined impacts.
            window.location.href = "/"
        }
    }, [ request ])

    return (
        <div className="danger-zone-view">
            <div className="danger-zone">
                <h2>Danger Zone</h2>
                <div className="danger-zone-view__delete-your-account">
                    <div className="danger-zone-view__explanation">Delete your account. This will delete
                    all of your posts and images, as well as your profile. This cannot
                    be undone. Please be certain.</div>
                    <div className="danger-zone-view__button-wrapper">
                        <Button type="warn" onClick={(e) => confirmDelete()}>Delete My Account</Button>
                    </div>
                    <AreYouSure isVisible={areYouSure} execute={deleteCurrentUser} cancel={() => setAreYouSure(false)} >
                        <p>Are you sure you want to delete your account?</p>
                        { contributionNotice }
                    </AreYouSure>
                </div>
                <RequestErrorModal message="Attempt to delete account" request={request} />
            </div>
        </div>
    )

}

export default UserAccountDangerZoneView

