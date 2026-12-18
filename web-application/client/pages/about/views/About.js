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
import { Link } from 'react-router-dom'

import {
    ArrowRightCircleIcon,
    ArrowRightIcon,
    ArrowUturnLeftIcon,
    BuildingLibraryIcon,
    CheckBadgeIcon,
    CheckCircleIcon,
    CheckIcon,
    CodeBracketIcon,
    DocumentTextIcon,
    HandRaisedIcon,
    HeartIcon,
    LockClosedIcon,
    MagnifyingGlassIcon,
    MusicalNoteIcon,
    NewspaperIcon,
    PlayCircleIcon,
    ScaleIcon,
    UsersIcon,
    XCircleIcon
} from '@heroicons/react/24/solid'

import logger from '/logger'

import { useNews, useNewsQuery } from '/lib/hooks/News'

import AboutMenu from '/components/about/AboutMenu'
import AboutSection from '/components/about/AboutSection'
import AboutHeading from '/components/about/AboutHeading'
import AboutCard from '/components/about/AboutCard'
import AboutButton from '/components/about/AboutButton'
import AboutBoardDiagram from '/components/about/AboutBoardDiagram'

import CommunitiesMarque from '/assets/communities-marque.svg'
import GoogleBadge from '/assets/get-it-on-google-play.png'
import AppleBadge from '/assets/download-from-app-store.svg'

import './About.css'

const GITHUB_URL = 'https://github.com/danielbingham/communities'
const GOOGLE_PLAY_URL = 'https://play.google.com/store/apps/details?id=social.communities'
const APP_STORE_URL = 'https://apps.apple.com/app/communities-social/id6751424847'

/**
 * The people building Communities, as the Team page introduces them.  Their
 * photos are cut down to the size they're shown at, in public/about/team.
 */
const TEAM = [
    { name: 'Daniel Bingham', role: 'Founder, Lead Developer', photo: '/about/team/daniel-bingham.jpg' },
    { name: 'Nathalie Maréchal', role: 'Advisory Board', photo: '/about/team/nathalie-marechal.jpg' },
    { name: 'Nate Johnson', role: 'Advisory Board', photo: '/about/team/nate-johnson.jpg' },
    { name: 'Hollie Hirst', role: 'Advisory Board', photo: '/about/team/hollie-hirst.jpg' }
]

/**
 * How many news posts the page shows.
 */
const LATEST_NEWS_COUNT = 3

const MONTHS = [ 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec' ]

/**
 * Format a news post's date, which is stored as MM/DD/YYYY, as "Sep 29,
 * 2026".  The parts are read directly, rather than through Date, so the date
 * can't shift with the reader's time zone.
 *
 * @param {string} date The post's date, as MM/DD/YYYY.
 *
 * @returns {string} The formatted date, or `date` as it is if it isn't in
 * that format.
 */
export const formatNewsDate = function(date) {
    const match = typeof date === 'string' ? date.match(/^(\d{2})\/(\d{2})\/(\d{4})$/) : null
    if ( match === null ) {
        return date
    }

    const month = MONTHS[parseInt(match[1], 10) - 1]
    if ( month === undefined ) {
        return date
    }

    return `${month} ${parseInt(match[2], 10)}, ${match[3]}`
}

/**
 * Get the address of a file in public/ on the site's host.  Files in public/
 * aren't in the apps' bundle, so the apps have to load them from the host.
 *
 * @param {string} host The site's host, from the system state.
 * @param {string} path The file's path in public/.
 *
 * @returns {string} The file's address, or `path` if `host` isn't a valid
 * base.
 */
const getPublicUrl = function(host, path) {
    try {
        return new URL(path, host).href
    } catch (error) {
        logger.error(error)
        return path
    }
}

/**
 * One of the latest news posts, as a card linking to the post.
 *
 * @param {Object} props
 * @param {string} props.slug The post's slug.
 *
 * @returns {JSX.Element|null}
 */
const LatestNewsItem = function({ slug }) {
    const [ news ] = useNews(slug)

    if ( news === null || news === undefined ) {
        return null
    }

    return (
        <li>
            <AboutCard className="about-view__news-item" to={`/about/news/${encodeURIComponent(news.slug)}`}>
                <span className="about-view__news-text">
                    <span className="about-view__news-date">{ formatNewsDate(news.date) }</span>
                    <span className="about-view__news-title">{ news.title }</span>
                </span>
                <ArrowRightIcon className="about-view__news-arrow" aria-hidden="true" />
            </AboutCard>
        </li>
    )
}

/**
 * The latest news posts, from the first page of News.
 *
 * @returns {JSX.Element}
 */
const LatestNews = function() {
    const [ query, request ] = useNewsQuery({ page: 1 })

    let content = null
    if ( query !== null && query !== undefined ) {
        if ( query.list.length > 0 ) {
            content = (
                <ul className="about-view__news-list">
                    { query.list.slice(0, LATEST_NEWS_COUNT).map((slug) => <LatestNewsItem key={slug} slug={slug} />) }
                </ul>
            )
        } else {
            content = ( <p className="about-view__news-message">There's no news yet.</p> )
        }
    } else if ( request?.state === 'failed' ) {
        content = ( <p className="about-view__news-message">We couldn't load the latest news.</p> )
    } else {
        content = ( <p className="about-view__news-message">Loading the latest news...</p> )
    }

    return content
}

/**
 * The About page: why people can trust Communities, where it is now, and
 * where it's going.  A full width marketing page, in the welcome page's
 * style, that keeps its look whatever the theme.
 *
 * @returns {JSX.Element}
 */
const About = function() {
    const host = useSelector((state) => state.system.host)
    const currentUser = useSelector((state) => state.authentication.currentUser)

    // Someone who's logged in can contribute now.  Someone who isn't needs an
    // account first.
    const isLoggedIn = currentUser !== null && currentUser !== undefined
    const contributeLink = isLoggedIn
        ? { to: '/account/contribute', text: 'Chip in what you can' }
        : { to: '/register', text: 'Join and chip in what you can' }

    return (
        <div className="about-view">

            { /* ========== Opening ========== */ }
            <AboutSection background="aqua" className="about-view__hero" innerClassName="about-view__hero-inner" labelledBy="about-heading">
                <AboutMenu className="about-view__menu" />
                <AboutHeading id="about-heading" level={1} size="hero" align="center" title="Here's why" subtitle="you can trust it" />
                <p className="about-view__lede">
                    Social media was built to connect us. Then ads, algorithms, and
                    billionaires took it over. Communities is built so that can't
                    happen again.
                </p>
                <nav className="about-view__jump" aria-label="On this page">
                    <a href="#governed-not-owned"><ScaleIcon aria-hidden="true" />Governed, not owned</a>
                    <a href="#it-cant-be-sold"><LockClosedIcon aria-hidden="true" />It can't be sold</a>
                    <a href="#funded-by-you"><HeartIcon aria-hidden="true" />Funded by you</a>
                    <a href="#made-for-people"><UsersIcon aria-hidden="true" />Made for connection</a>
                    <a href="#open-by-default"><CodeBracketIcon aria-hidden="true" />Open by default</a>
                </nav>
            </AboutSection>

            { /* ========== Governed, not owned ========== */ }
            <AboutSection id="governed-not-owned" background="white" labelledBy="governed-not-owned-heading">
                <div className="about-view__claim">
                    <div className="about-view__claim-text">
                        <AboutHeading id="governed-not-owned-heading" title="Governed," subtitle="not owned" />
                        <p>
                            Communities is becoming a cooperative. Users will elect half
                            the board and workers will elect the other half, so no owner
                            can turn it against you.
                        </p>
                        <ul className="about-view__ticks">
                            <li><CheckCircleIcon aria-hidden="true" /><span><strong>Recall</strong> a board that goes off the rails.</span></li>
                            <li><CheckCircleIcon aria-hidden="true" /><span><strong>Overrule</strong> it by referendum.</span></li>
                            <li><CheckCircleIcon aria-hidden="true" /><span><strong>Ratify</strong> every major decision.</span></li>
                        </ul>
                        <p className="about-view__note">
                            This is the plan. We'll all write the cooperative's constitution
                            together. Users will ratify it. Then we'll hold the first board election.
                        </p>
                    </div>
                    <div className="about-view__claim-visual">
                        <AboutCard className="about-view__board">
                            <AboutBoardDiagram />
                            <ul className="about-view__powers">
                                <li><ArrowUturnLeftIcon aria-hidden="true" /><strong>Recall</strong><span>Remove the board between elections</span></li>
                                <li><HandRaisedIcon aria-hidden="true" /><strong>Referendum</strong><span>Overrule the board directly</span></li>
                                <li><CheckBadgeIcon aria-hidden="true" /><strong>Ratify</strong><span>Major changes need your vote</span></li>
                            </ul>
                        </AboutCard>
                    </div>
                </div>
            </AboutSection>

            { /* ========== It can't be sold ========== */ }
            <AboutSection id="it-cant-be-sold" background="aqua-reverse" labelledBy="it-cant-be-sold-heading">
                <div className="about-view__claim about-view__claim--flip">
                    <div className="about-view__claim-text">
                        <AboutHeading id="it-cant-be-sold-heading" title="It can't" subtitle="be sold" />
                        <p>
                            Until the cooperative exists, Communities is a small company
                            owned by its founder. Its operating agreement forbids selling
                            it, and legally requires converting it to a cooperative once it
                            can pay its bills.
                        </p>
                        <Link className="about-view__more" to="/about/operating-agreement">
                            Read the operating agreement <ArrowRightIcon aria-hidden="true" />
                        </Link>
                    </div>
                    <div className="about-view__claim-visual">
                        <figure className="about-view__agreement">
                            <div className="about-view__agreement-title">
                                Operating Agreement of<br />Communities Social, LLC
                            </div>
                            <div className="about-view__agreement-subtitle">
                                A Single Member Limited Liability Company with Cooperative Conversion Provisions
                            </div>
                            <blockquote className="about-view__agreement-text">
                                <p>
                                    <strong>2.3 Transfer Restrictions.</strong> <mark>The Founder may not
                                    transfer, assign, or otherwise dispose of membership interests</mark> except
                                    in connection with the cooperative conversion process outlined in
                                    Article VIII.
                                </p>
                                <p>
                                    <strong>1.4 Purpose.</strong> &hellip; with the ultimate goal
                                    of <mark>converting to a democratically governed, multi-stakeholder,
                                    cooperative structure</mark> upon achieving Financial Sustainability.
                                </p>
                            </blockquote>
                            <figcaption className="about-view__agreement-stamp">Not for sale</figcaption>
                        </figure>
                    </div>
                </div>
            </AboutSection>

            { /* ========== Funded by you ========== */ }
            <AboutSection id="funded-by-you" background="white" labelledBy="funded-by-you-heading">
                <div className="about-view__claim">
                    <div className="about-view__claim-text">
                        <AboutHeading id="funded-by-you-heading" title="Funded by you," subtitle="not advertisers" />
                        <p>
                            Whoever pays for a platform controls it. So the people who use
                            Communities pay for it: pay what you can, all the way down to
                            $0. Nobody has to pay to use it.
                        </p>
                        <Link className="about-view__more" to={contributeLink.to}>
                            { contributeLink.text } <ArrowRightIcon aria-hidden="true" />
                        </Link>
                    </div>
                    <div className="about-view__claim-visual">
                        <AboutCard className="about-view__pay">
                            <div className="about-view__pay-label">Pay what you can</div>
                            <div className="about-view__pay-amount">$10 <span>/ month suggested</span></div>
                            <div className="about-view__pay-scale" aria-hidden="true">
                                <div className="about-view__pay-track">
                                    <div className="about-view__pay-marker"></div>
                                </div>
                                <div className="about-view__pay-ticks">
                                    <span className="about-view__pay-free">$0 is fine</span>
                                    <span>$5</span>
                                    <span>$10</span>
                                    <span>$15</span>
                                    <span>$20+</span>
                                </div>
                            </div>
                            <ul className="about-view__nos">
                                <li><XCircleIcon aria-hidden="true" />No ads</li>
                                <li><XCircleIcon aria-hidden="true" />No tracking</li>
                                <li><XCircleIcon aria-hidden="true" />No selling your data</li>
                                <li><XCircleIcon aria-hidden="true" />No venture capital</li>
                            </ul>
                        </AboutCard>
                    </div>
                </div>
            </AboutSection>

            { /* ========== Made for people ========== */ }
            <AboutSection id="made-for-people" background="aqua" innerClassName="about-view__phone-inner" labelledBy="made-for-people-heading">
                <div className="about-view__claim about-view__claim--flip about-view__claim--phone">
                    <div className="about-view__claim-text">
                        <AboutHeading id="made-for-people-heading" title="Made for people," subtitle="not engagement" />
                        <p>
                            Nobody here profits from your screen time, so it's built to help
                            you connect, then let you go.
                        </p>
                        <ul className="about-view__ticks">
                            <li><CheckCircleIcon aria-hidden="true" /><span><strong>Friends, not followers.</strong> People you actually know.</span></li>
                            <li><CheckCircleIcon aria-hidden="true" /><span><strong>Pages, not infinite scroll.</strong> Natural places to stop.</span></li>
                            <li><CheckCircleIcon aria-hidden="true" /><span><strong>No dopamine pings.</strong> No notifications for likes or shares.</span></li>
                            <li><CheckCircleIcon aria-hidden="true" /><span><strong>Groups</strong> to organize, with <strong>events</strong> coming soon.</span></li>
                        </ul>
                    </div>
                    <div className="about-view__claim-visual about-view__phone">
                        <img
                            src={getPublicUrl(host, '/about/phone-app-group-image.png')}
                            alt="The Communities app on a phone, showing a list of groups."
                            loading="lazy"
                        />
                    </div>
                </div>
            </AboutSection>

            { /* ========== Open by default ========== */ }
            <AboutSection id="open-by-default" background="white" labelledBy="open-by-default-heading">
                <div className="about-view__claim">
                    <div className="about-view__claim-text">
                        <AboutHeading id="open-by-default-heading" title="Open" subtitle="by default" />
                        <p>
                            Trust shouldn't require taking our word for it. Read the code,
                            read the rules, and follow along as we build.
                        </p>
                    </div>
                    <div className="about-view__claim-visual">
                        <ul className="about-view__open">
                            <li>
                                <AboutCard className="about-view__open-item" href={GITHUB_URL}>
                                    <span className="about-view__open-icon"><CodeBracketIcon aria-hidden="true" /></span>
                                    <span className="about-view__open-text"><strong>The code</strong>Open source under the AGPL-3.0, on GitHub</span>
                                    <ArrowRightIcon className="about-view__open-arrow" aria-hidden="true" />
                                </AboutCard>
                            </li>
                            <li>
                                <AboutCard className="about-view__open-item" to="/about/operating-agreement">
                                    <span className="about-view__open-icon"><DocumentTextIcon aria-hidden="true" /></span>
                                    <span className="about-view__open-text"><strong>The rules</strong>The operating agreement we're bound by, in full</span>
                                    <ArrowRightIcon className="about-view__open-arrow" aria-hidden="true" />
                                </AboutCard>
                            </li>
                            <li>
                                <AboutCard className="about-view__open-item" to="/about/news">
                                    <span className="about-view__open-icon"><NewspaperIcon aria-hidden="true" /></span>
                                    <span className="about-view__open-text"><strong>The progress</strong>Transparency updates and news</span>
                                    <ArrowRightIcon className="about-view__open-arrow" aria-hidden="true" />
                                </AboutCard>
                            </li>
                        </ul>
                    </div>
                </div>
            </AboutSection>

            { /* ========== Where we are ========== */ }
            <AboutSection id="where-we-are" background="aqua-reverse" labelledBy="where-we-are-heading">
                <AboutHeading align="center" id="where-we-are-heading" title="Where we are" subtitle="in progress" />
                <div className="about-view__status">
                    <AboutCard className="about-view__status-card">
                        <h3 className="about-view__status-when">Today</h3>
                        <p className="about-view__status-summary">A small company, legally bound to become a cooperative.</p>
                        <ul>
                            <li><CheckIcon aria-hidden="true" /><span>Live on the web, iOS, and Android.</span></li>
                            <li><CheckIcon aria-hidden="true" /><span>Owned by our founder, Daniel Bingham, under an operating agreement that bars a sale.</span></li>
                            <li><CheckIcon aria-hidden="true" /><span>Funded by user contributions, plus a foundation grant.</span></li>
                            <li><CheckIcon aria-hidden="true" /><span>Building an advisory board to help form the cooperative.</span></li>
                        </ul>
                    </AboutCard>
                    <div className="about-view__status-arrow" aria-hidden="true"><ArrowRightCircleIcon /></div>
                    <div className="about-view__status-card about-view__status-card--next">
                        <h3 className="about-view__status-when">Next</h3>
                        <p className="about-view__status-summary">A cooperative you help govern.</p>
                        <ul>
                            <li><ArrowRightIcon aria-hidden="true" /><span>Write the cooperative's constitution, with you.</span></li>
                            <li><ArrowRightIcon aria-hidden="true" /><span>Ratify it in a vote, here on the platform.</span></li>
                            <li><ArrowRightIcon aria-hidden="true" /><span>Elect the first board: half users, half workers.</span></li>
                        </ul>
                        <p className="about-view__status-help">
                            Want to help shape it? <Link to="/about/team#join-the-advisory-board">Join the advisory board <ArrowRightIcon aria-hidden="true" /></Link>
                        </p>
                    </div>
                </div>
            </AboutSection>

            { /* ========== The people building it, and the latest news ========== */ }
            <AboutSection id="people-and-news" background="white" innerClassName="about-view__people-news">
                <div>
                    <h2 className="about-view__minor-heading">The people <em>building it</em></h2>
                    <ul className="about-view__people">
                        { TEAM.map((person) => (
                            <li key={person.name} className="about-view__person">
                                <img src={getPublicUrl(host, person.photo)} alt="" loading="lazy" />
                                <span>
                                    <strong>{ person.name }</strong>
                                    <span>{ person.role }</span>
                                </span>
                            </li>
                        )) }
                    </ul>
                    <Link className="about-view__more" to="/about/team">Meet the team <ArrowRightIcon aria-hidden="true" /></Link>
                </div>
                <div>
                    <h2 className="about-view__minor-heading">Latest <em>news</em></h2>
                    <LatestNews />
                    <Link className="about-view__more" to="/about/news">All news <ArrowRightIcon aria-hidden="true" /></Link>
                </div>
            </AboutSection>

            { /* ========== Where we want to go ========== */ }
            <AboutSection id="where-we-want-to-go" background="navy" labelledBy="where-we-want-to-go-heading">
                <AboutHeading align="center" inverse={true} id="where-we-want-to-go-heading" title="Where we want to go" subtitle="a cooperative web" />
                <div className="about-view__vision">
                    <p>
                        Communities is the first step. When it brings in more than it needs,
                        we want to put the surplus toward building more cooperative
                        platforms, each governed by the people who use and build it.
                    </p>
                    <ul className="about-view__platforms" aria-label="Platforms a cooperative web could include">
                        <li className="about-view__platform about-view__platform--live">
                            <img className="about-view__platform-icon" src={CommunitiesMarque} alt="" />
                            <span className="about-view__platform-name">Communities</span>
                        </li>
                        <li className="about-view__platform">
                            <PlayCircleIcon className="about-view__platform-icon" aria-hidden="true" />
                            <span className="about-view__platform-name">Video?</span>
                        </li>
                        <li className="about-view__platform">
                            <NewspaperIcon className="about-view__platform-icon" aria-hidden="true" />
                            <span className="about-view__platform-name">Newsletters?</span>
                        </li>
                        <li className="about-view__platform">
                            <MusicalNoteIcon className="about-view__platform-icon" aria-hidden="true" />
                            <span className="about-view__platform-name">Music?</span>
                        </li>
                        <li className="about-view__platform about-view__platform--hub">
                            <BuildingLibraryIcon className="about-view__platform-icon" aria-hidden="true" />
                            <span className="about-view__platform-name">Cooperative umbrella</span>
                        </li>
                        <li className="about-view__platform">
                            <MagnifyingGlassIcon className="about-view__platform-icon" aria-hidden="true" />
                            <span className="about-view__platform-name">Search?</span>
                        </li>
                    </ul>
                </div>
            </AboutSection>

            { /* ========== Call to action ========== */ }
            <AboutSection background="aqua-reverse" innerClassName="about-view__cta">
                <AboutHeading align="center" size="large" title="Social media" subtitle="we govern together" />
                <p className="about-view__cta-text">Come help build it.</p>
                { isLoggedIn
                    ? <AboutButton to="/account/contribute" size="big">Chip in what you can</AboutButton>
                    : <AboutButton to="/register" size="big">Join Communities</AboutButton>
                }
                <p className="about-view__cta-fine">
                    { isLoggedIn ? 'Pay what you can, down to $0' : 'Free to join' } &bull; Supported by its users
                </p>
                <div className="about-view__stores">
                    <a href={GOOGLE_PLAY_URL} target="_blank" rel="noopener noreferrer" className="about-view__store about-view__store--google">
                        <img src={GoogleBadge} alt="Get it on Google Play" />
                    </a>
                    <a href={APP_STORE_URL} target="_blank" rel="noopener noreferrer" className="about-view__store about-view__store--apple">
                        <img src={AppleBadge} alt="Download on the App Store" />
                    </a>
                </div>
            </AboutSection>
        </div>
    )
}

export default About
