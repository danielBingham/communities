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
import { useSelector } from 'react-redux'

import { useFeature } from '/lib/hooks/feature'

import Card from '/components/ui/Card'
import Button from '/components/ui/Button'

import './ContributionCard.css'

/**
 * A card offering a monthly contribution of `amount`, through that amount's
 * Stripe Payment Link from the configuration.
 *
 * For logged in users, the link is prefilled with their email and, with
 * `feat-627-v1-contribution-page`, carries their id as the checkout's
 * `client_reference_id`, so we can link the contribution to their account
 * when Stripe sends them back to /account/contribute.
 *
 * @param {object} props
 * @param {number} props.amount The monthly amount, in dollars.  Must have a
 * link in `stripe.links`.
 * @param {string} props.explanation A line about the amount.
 * @param {function} props.onClick Optional.  Called when they click
 * Contribute.
 */
const ContributionCard = function({ amount, explanation, onClick }) {

    const currentUser = useSelector((state) => state.authentication.currentUser)
    const links = useSelector((state) => state.system.configuration.stripe.links)

    const hasContributionLinking = useFeature('feat-627-v1-contribution-page')

    const contribution = `$${amount}`

    let link = links[amount]
    if ( currentUser && link ) {
        const url = new URL(link)
        url.searchParams.set('prefilled_email', currentUser.email)
        if ( hasContributionLinking ) {
            url.searchParams.set('client_reference_id', currentUser.id)
        }
        link = url.href
    }

    return (
        <div className="contribution">
            <Card>
                <h2>Contribute { contribution } / month</h2>
                <div className="explanation">{ explanation }</div>
                <Button type="primary" href={link} external={true} onClick={onClick}>Contribute</Button>
            </Card>
        </div>
    )
}

export default ContributionCard
