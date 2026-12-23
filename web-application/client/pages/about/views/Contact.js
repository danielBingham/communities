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
import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { Clipboard } from '@capacitor/clipboard'

import {
    BugAntIcon,
    ChatBubbleLeftRightIcon,
    CheckIcon,
    ClipboardDocumentIcon,
    ClockIcon,
    EnvelopeIcon,
    UserGroupIcon
} from '@heroicons/react/24/solid'

import logger from '/logger'

import AboutMasthead from '/components/about/AboutMasthead'
import AboutGitHubMark from '/components/about/AboutGitHubMark'

import './Contact.css'

export const EMAIL = 'contact@communities.social'
export const FEEDBACK_GROUP = '/group/communities-feedback-and-discussion'
export const GITHUB_REPOSITORY = 'https://github.com/danielbingham/communities'
export const GITHUB_ISSUES = 'https://github.com/danielbingham/communities/issues'

/**
 * How long the copy button shows that it worked, or didn't, in milliseconds.
 */
const COPY_STATUS_TIME = 2500

const CopyStatus = {
    None: 'none',
    Copied: 'copied',
    Failed: 'failed'
}

/**
 * A link that opens off of Communities, in a new tab.
 *
 * @param {Object} props
 * @param {string} props.href Where it goes.
 * @param {string} [props.className] Classes to add to it.
 * @param {JSX.Element|JSX.Element[]|string} props.children Its text.
 *
 * @returns {JSX.Element}
 */
const ExternalLink = function({ href, className, children }) {
    return (
        <a href={href} className={className} target="_blank" rel="noopener noreferrer">{ children }</a>
    )
}

/**
 * The Contact page: how to reach us in the open (the feedback group, and
 * GitHub), or privately (email), then how to report a bug, which can go
 * either way.
 *
 * @returns {JSX.Element}
 */
const Contact = function() {
    const currentUser = useSelector((state) => state.authentication.currentUser)

    const [ copyStatus, setCopyStatus ] = useState(CopyStatus.None)

    // Let the copy button go back to normal after a moment.
    useEffect(() => {
        if ( copyStatus === CopyStatus.None ) {
            return
        }
        const timeout = setTimeout(() => setCopyStatus(CopyStatus.None), COPY_STATUS_TIME)
        return () => clearTimeout(timeout)
    }, [ copyStatus ])

    /**
     * Copy the email address, through Capacitor's Clipboard, so it works in
     * the apps too.
     *
     * @returns {Promise<void>}
     */
    const copyEmail = async function() {
        try {
            await Clipboard.write({ string: EMAIL })
            setCopyStatus(CopyStatus.Copied)
        } catch (error) {
            logger.error(`Failed to write the email address to the clipboard: `, error)
            setCopyStatus(CopyStatus.Failed)
        }
    }

    let copyMessage = ''
    if ( copyStatus === CopyStatus.Copied ) {
        copyMessage = 'Email address copied.'
    } else if ( copyStatus === CopyStatus.Failed ) {
        copyMessage = 'Couldn\'t copy the email address.'
    }

    const isLoggedIn = currentUser !== null && currentUser !== undefined

    return (
        <div className="contact-view">
            <AboutMasthead headingId="contact-heading" title="Talk with us" subtitle="in the open, or privately" />

            <div className="contact-view__panels">
                <section className="contact-view__panel contact-view__panel--open" aria-labelledby="contact-open-heading">
                    <p className="contact-view__eyebrow"><ChatBubbleLeftRightIcon aria-hidden="true" />In the open</p>
                    <h2 id="contact-open-heading" className="contact-view__panel-title">Communities Feedback and Discussion</h2>
                    <div className="contact-view__text">
                        <p>
                            We're eager for your feedback and ideas. We maintain a public group on the
                            platform, <Link to={FEEDBACK_GROUP}>Communities Feedback and Discussion</Link>,
                            that anyone can post to for discussion of the platform and its direction.
                        </p>
                        <p>
                            If you have thoughts, feedback, ideas, feel free to post them there!  We
                            actively participate in the discussions in the group.
                        </p>
                    </div>
                    <div className="contact-view__actions">
                        <Link className="contact-view__button contact-view__button--navy" to={FEEDBACK_GROUP}>
                            <UserGroupIcon aria-hidden="true" />Go to the group
                        </Link>
                    </div>
                    { ! isLoggedIn && (
                        <p className="contact-view__account-note">
                            You'll need an account to see the group: <Link to="/login">log in</Link>, or <Link to="/register">join Communities</Link>.
                        </p>
                    )}

                    <div className="contact-view__github">
                        <h3 className="contact-view__subtitle">On GitHub</h3>
                        <div className="contact-view__text">
                            <p>
                                Communities is open source. You can <ExternalLink href={GITHUB_ISSUES}>open an
                                issue</ExternalLink> in the <ExternalLink href={GITHUB_REPOSITORY}>Github Repository</ExternalLink>.
                            </p>
                        </div>
                        <div className="contact-view__actions">
                            <ExternalLink className="contact-view__button contact-view__button--outline" href={GITHUB_ISSUES}>
                                <AboutGitHubMark />Open an issue
                            </ExternalLink>
                        </div>
                    </div>
                </section>

                <section className="contact-view__panel contact-view__panel--private" aria-labelledby="contact-private-heading">
                    <p className="contact-view__eyebrow"><EnvelopeIcon aria-hidden="true" />Privately</p>
                    <h2 id="contact-private-heading" className="contact-view__panel-title">Email us</h2>
                    <div className="contact-view__address">
                        <a className="contact-view__email" href={`mailto:${EMAIL}`}>contact@<wbr />communities.social</a>
                        <button
                            type="button"
                            className={`contact-view__copy contact-view__copy--${copyStatus}`}
                            onClick={copyEmail}
                            aria-label="Copy email address"
                            title="Copy email address"
                        >
                            { copyStatus === CopyStatus.Copied ? <CheckIcon aria-hidden="true" /> : <ClipboardDocumentIcon aria-hidden="true" /> }
                        </button>
                        <span className="contact-view__copy-status" role="status">{ copyMessage }</span>
                    </div>
                    <div className="contact-view__text">
                        <p>
                            If you have any issues with the platform that require our direct
                            assistance, please reach out to us directly by email.
                        </p>
                        <p>For any other issue, too.</p>
                    </div>
                    <div className="contact-view__when">
                        <ClockIcon aria-hidden="true" />
                        <p>
                            We monitor that email during working hours on business days in the US
                            Eastern timezone and will get back to you as quickly as we can. We're a tiny
                            team right now, so it may take several business days at times. Please be
                            patient with us right now as we try to get this thing off the ground!
                        </p>
                    </div>
                </section>
            </div>

            <div className="contact-view__bugs">
                <section className="contact-view__bugs-inner" aria-labelledby="contact-bugs-heading">
                    <BugAntIcon className="contact-view__bugs-icon" aria-hidden="true" />
                    <div>
                        <h2 id="contact-bugs-heading" className="contact-view__bugs-title">Found a bug?</h2>
                        <div className="contact-view__text">
                            <p>
                                If you encounter bugs you have three avenues for reporting available to
                                you: post in <Link to={FEEDBACK_GROUP}>Communities Feedback and Discussion</Link>, <a href={`mailto:${EMAIL}`}>email
                                us</a>, or <ExternalLink href={GITHUB_ISSUES}>open an issue</ExternalLink> in
                                the <ExternalLink href={GITHUB_REPOSITORY}>Github Repository</ExternalLink>. Any of them
                                works, and you should use the one you are most comfortable with!
                            </p>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    )
}

export default Contact
