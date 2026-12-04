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
import { useSelector } from 'react-redux'

import { useRequest } from '/lib/hooks/useRequest'
import { isNativePlatform } from '/lib/native'

import { postContributionPortalSessions } from '/state/Contribution'

import AreYouSure from '/components/AreYouSure'
import Spinner from '/components/Spinner'
import Button from '/components/ui/Button'
import Card from '/components/ui/Card'
import { RequestErrorModal } from '/components/errors/RequestError'

import './CurrentContribution.css'

/**
 * Format a Contribution's monthly amount as currency: "$10", or "$12.50"
 * when it isn't whole dollars.
 *
 * @param {object} contribution The Contribution.
 *
 * @return {string} The formatted amount.
 */
export const formatContributionAmount = function(contribution) {
    const amount = contribution.amount
    try {
        return new Intl.NumberFormat('en-us', {
            style: 'currency',
            currency: (contribution.currency ?? 'usd').toUpperCase(),
            minimumFractionDigits: Number.isInteger(amount) ? 0 : 2
        }).format(amount)
    } catch (error) {
        return `$${amount}`
    }
}

/**
 * Format an ISO 8601 date the way we show it: "January 3, 2027".
 *
 * @param {string|null} date The date.
 *
 * @return {string|null} The formatted date, or null.
 */
const formatDate = function(date) {
    if ( ! date ) {
        return null
    }

    return new Date(date).toLocaleDateString('en-us', { month: 'long', day: 'numeric', year: 'numeric' })
}

/**
 * One of the current user's monthly contributions, with buttons to change
 * its amount (in Stripe's customer portal) or cancel it.
 *
 * Cancelling is left to the parent, which keeps the request: once it
 * succeeds, this contribution is gone and this component with it.
 *
 * @param {object} props
 * @param {object} props.contribution The Contribution.
 * @param {function} props.onCancel Called with the Contribution once the
 * user confirms they want to cancel it.
 * @param {boolean} props.isCancelling Whether it's being cancelled.
 */
const CurrentContribution = function({ contribution, onCancel, isCancelling }) {
    const [ areYouSure, setAreYouSure ] = useState(false)

    const [ portalRequest, makePortalRequest ] = useRequest()

    const portalURI = useSelector((state) => state.system.configuration.stripe.portal)

    const amount = formatContributionAmount(contribution)
    const nextPaymentDate = formatDate(contribution.nextPaymentDate)
    const hasFailedPayment = contribution.status === 'past_due' || contribution.status === 'unpaid'

    const changeAmount = function() {
        makePortalRequest(postContributionPortalSessions(contribution))
    }

    const cancel = function() {
        setAreYouSure(false)
        onCancel(contribution)
    }

    // Portal sessions are short-lived, so we create one when it's asked for
    // and go straight there.  On the web, go in this tab: Stripe sends them
    // back here when they're done.  The apps have to open Stripe in the
    // system browser, which takes a tap, so they get a link instead (below).
    useEffect(function() {
        if ( portalRequest?.state === 'fulfilled' && ! isNativePlatform() ) {
            window.location.assign(portalRequest.response.body.url)
        }
    }, [ portalRequest ])

    const portalURL = portalRequest?.state === 'fulfilled' ? portalRequest.response.body.url : null
    const isOpeningPortal = portalRequest?.state === 'pending' || ( portalURL !== null && ! isNativePlatform() )

    let changeAmountButton = (
        <Button onClick={changeAmount} disabled={isOpeningPortal || isCancelling}>
            { isOpeningPortal ? <Spinner /> : 'Change Amount' }
        </Button>
    )
    if ( portalURL !== null && isNativePlatform() ) {
        changeAmountButton = (
            <Button type="primary" href={portalURL} external={true}>Continue to Stripe</Button>
        )
    }

    return (
        <div className="current-contribution">
            <Card>
                <h2>Contributing { amount } / month</h2>
                <div className="current-contribution__details">
                    { hasFailedPayment && <p className="current-contribution__failed-payment">
                        Your last payment didn't go through.  Please <a href={portalURI} target="_blank">update your payment method on Stripe</a> to keep contributing.
                    </p> }
                    { ! hasFailedPayment && nextPaymentDate !== null && <p>Your next payment is on { nextPaymentDate }.</p> }
                    <p>Thank you for helping keep Communities running!</p>
                </div>
                <div className="current-contribution__actions">
                    { changeAmountButton }
                    <Button type="warn" onClick={() => setAreYouSure(true)} disabled={isCancelling}>
                        { isCancelling ? <Spinner /> : 'Cancel Contribution' }
                    </Button>
                </div>
            </Card>
            <AreYouSure
                isVisible={areYouSure}
                cancelLabel="Keep Contributing"
                executeLabel="Cancel Contribution"
                cancel={() => setAreYouSure(false)}
                execute={cancel}
            >
                <p>Cancel your { amount } / month contribution?</p>
                <p>It stops immediately and you won't be charged again.  This can't be undone, but you can start a new contribution at any time.</p>
            </AreYouSure>
            <RequestErrorModal message="Opening Stripe to change your contribution" request={portalRequest} />
        </div>
    )
}

export default CurrentContribution
