import React, { useState, useEffect, useRef } from 'react'
import { useSelector } from 'react-redux'
import { useSearchParams } from 'react-router-dom'

import { useFeature } from '/lib/hooks/feature'
import { useRequest } from '/lib/hooks/useRequest'

import { getContributions, postContributionLinks, deleteContribution } from '/state/Contribution'

import ContributionCard from '/components/contribution/ContributionCard'
import CurrentContribution, { formatContributionAmount } from '/components/contribution/CurrentContribution'
import Spinner from '/components/Spinner'
import Alert from '/components/ui/Alert'
import Button from '/components/ui/Button'
import { RequestErrorModal } from '/components/errors/RequestError'

import './ContributionView.css'

/**
 * The account page's Contribution tab.
 *
 * With `feat-627-v1-contribution-page`, it shows the user's current monthly
 * contributions, which they can change or cancel, in place of the cards for
 * starting one.  When Stripe sends them back here from a checkout, with
 * `checkout_session_id`, it links that contribution to their account first.
 */
const ContributionView = function() {
    const [ showMore, setShowMore ] = useState(false)
    const [ cancelledContribution, setCancelledContribution ] = useState(null)

    const [ contributionsRequest, makeContributionsRequest ] = useRequest()
    const [ linkRequest, makeLinkRequest ] = useRequest()
    const [ cancelRequest, makeCancelRequest ] = useRequest()

    const [ searchParams, setSearchParams ] = useSearchParams()

    const hasContributionLookup = useFeature('feat-627-v1-contribution-page')

    const currentUser = useSelector((state) => state.authentication.currentUser)
    const portalURI = useSelector((state) => state.system.configuration.stripe.portal)
    const isActive = useSelector((state) => state.system.isActive)

    const contributionIds = useSelector((state) => currentUser ? state.Contribution.byUserId[currentUser.id] : undefined)
    const contributionDictionary = useSelector((state) => state.Contribution.dictionary)

    // Null until we've heard from the server.
    const contributions = contributionIds !== undefined
        ? contributionIds.map((id) => contributionDictionary[id]).filter((contribution) => contribution !== undefined)
        : null

    const refreshContributions = function() {
        makeContributionsRequest(getContributions(currentUser.id))
    }

    const cancelContribution = function(contribution) {
        setCancelledContribution(contribution)
        makeCancelRequest(deleteContribution(contribution))
    }

    // Load their contributions.  If Stripe just sent them back from a
    // checkout, link it to their account first: that responds with their
    // contributions too.
    useEffect(function() {
        if ( ! hasContributionLookup || ! currentUser ) {
            return
        }

        const checkoutSessionId = searchParams.get('checkout_session_id')
        if ( checkoutSessionId ) {
            makeLinkRequest(postContributionLinks(currentUser.id, checkoutSessionId))

            // Take it out of the URL, so reloading the page doesn't try to
            // link it again.
            const params = new URLSearchParams(searchParams)
            params.delete('checkout_session_id')
            setSearchParams(params, { replace: true })
        } else {
            refreshContributions()
        }
    }, [ hasContributionLookup, currentUser?.id ])

    // If linking failed, still show them the contributions we can find.
    useEffect(function() {
        if ( linkRequest?.state === 'failed' ) {
            refreshContributions()
        }
    }, [ linkRequest?.state ])

    // If cancelling failed, the contribution may have changed on Stripe (or
    // already been cancelled there), so check what they have now.
    useEffect(function() {
        if ( cancelRequest?.state === 'failed' ) {
            refreshContributions()
        }
    }, [ cancelRequest?.state ])

    // Check again whenever they come back to the page, since they may have
    // started, changed or cancelled a contribution on Stripe in another tab
    // (or, in the apps, the system browser).
    useEffect(function() {
        if ( ! hasContributionLookup || ! currentUser ) {
            return
        }

        const onVisibilityChange = function() {
            if ( document.visibilityState === 'visible' ) {
                refreshContributions()
            }
        }

        document.addEventListener('visibilitychange', onVisibilityChange)
        return () => {
            document.removeEventListener('visibilitychange', onVisibilityChange)
        }
    }, [ hasContributionLookup, currentUser?.id ])

    // In the apps, check again when the app comes back to the foreground.
    // Skip the first run: the effect above loads them on mount.
    const isFirstActiveRun = useRef(true)
    useEffect(function() {
        if ( isFirstActiveRun.current ) {
            isFirstActiveRun.current = false
            return
        }

        if ( hasContributionLookup && currentUser && isActive ) {
            refreshContributions()
        }
    }, [ isActive ])

    const isLoading = hasContributionLookup && contributions === null
        && ( contributionsRequest === null || contributionsRequest.state === 'pending' || linkRequest?.state === 'pending' )
    const hasContributions = contributions !== null && contributions.length > 0
    const lookupFailed = hasContributionLookup && contributions === null && contributionsRequest?.state === 'failed'
    const showCards = ! hasContributionLookup || ( ! isLoading && ! hasContributions )

    let contributionsView = null
    if ( isLoading ) {
        contributionsView = (
            <div className="contribution-view__loading">
                <Spinner />
            </div>
        )
    } else if ( hasContributions ) {
        contributionsView = (
            <div className="contribution-view__current">
                { contributions.map((contribution) => (
                    <CurrentContribution
                        key={contribution.id}
                        contribution={contribution}
                        onCancel={cancelContribution}
                        isCancelling={cancelRequest?.state === 'pending' && cancelledContribution?.id === contribution.id}
                    />
                )) }
            </div>
        )
    }

    return (
        <div className="contribution-view">
            { showCards && <div className="intro">
                <p>
                    Developing, maintaining, and moderating this platform all cost money.
                </p>
                <p>
                    We're not taking venture capital, not showing you ads, and not selling your data.
                </p>
                <p>
                    We need users to contribute for this to work.
                </p>
                <p>
                    Our bills are monthly, so we're asking users to contribute <strong>$10 / month</strong>, or whatever you can.
                </p>
                { ! hasContributionLookup && <p>
                    <strong>Beta:</strong> If you've already set up a contribution, <a href={portalURI}>click here</a> to manage it. If you have any issues, please reach out to <a href="mailto:contact@communities.social">contact@communities.social</a>.
                </p> }
            </div> }

            { linkRequest?.state === 'failed' && <div className="contribution-view__message contribution-view__message--error" role="alert">
                <p>We couldn't link that contribution to your account. { linkRequest.error?.message }</p>
            </div> }
            { lookupFailed && <div className="contribution-view__message contribution-view__message--error" role="alert">
                <p>We couldn't check for your contribution right now.  If you already contribute, you can still manage your contribution on Stripe below.</p>
            </div> }

            { contributionsView }

            { ! showCards && <div className="contribution-view__support-message">If you have any issues with your contribution, please reach out to <a href="mailto:contact@communities.social">contact@communities.social</a></div> }

            { showCards && <>
                <div className="contribution-grid">
                    <ContributionCard amount={5} explanation={"Cost of a cup of coffee."} />
                    <ContributionCard amount={10} explanation={"Sustainable contribution."} />
                    <ContributionCard amount={15} explanation={"Cost of streaming service."} />
                </div>

                <div className="additional-contributions">
                    <a href="" onClick={(e) => { e.preventDefault(); setShowMore( ! showMore) }}>{ showMore ? 'Hide' : 'Show' } Supporter Levels</a>
                </div>
                <div className="contribution-grid" style={{ display: ( showMore ? 'grid' : 'none' ) }}>
                    <ContributionCard amount={20} explanation={"Cover one other person's contribution."} />
                    <ContributionCard amount={50} explanation={"Cover four other people's contributions."} />
                    <ContributionCard amount={100} explanation={"Cover nine other person's contribution."} />
                </div>
            </> }

            <div className="contribution-view__additional-options">
                <div className="contribution-view__one-time">
                    { hasContributions ? <p>If you would like to make an additional one time contribution, you can do so here.</p> : <p>If you can't make a monthly commitment, but would still like to contribute, you can make a one time contribution here.</p> }
                    <div className="contribution-view__one-time__button">
                        <Button href="https://donate.stripe.com/3cIfZ8cvIeDo8hwakogUM0a" external={true}>Make a One Time Contribution</Button>
                    </div>
                </div>

                { hasContributionLookup && <div className="contribution-view__portal">
                     <p>If you contributed with another email address, you can manage your contribution on Stripe.</p>
                    <div className="contribution-view__portal__button">
                        <Button href={portalURI} external={true}>Manage Contributions on Stripe</Button>
                    </div>
                </div> }
            </div>
            { hasContributionLookup && showCards && <div className="contribution-view__support-message">
                If you have any issues with your contribution, please reach out to <a href="mailto:contact@communities.social">contact@communities.social</a>.
            </div> }

            { linkRequest?.state === 'fulfilled' && <Alert type="success" timeout={5000}>Thank you for contributing!  Your contribution is linked to your account.</Alert> }
            { cancelRequest?.state === 'fulfilled' && cancelledContribution !== null && <Alert type="success" timeout={5000}>
                Your { formatContributionAmount(cancelledContribution) } / month contribution has been cancelled.
            </Alert> }
            <RequestErrorModal message="Cancelling your contribution" request={cancelRequest} />
        </div>
    )
}

export default ContributionView
