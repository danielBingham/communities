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
import { Link } from 'react-router-dom'
import {
    CurrencyDollarIcon,
    DocumentTextIcon,
    HeartIcon,
    XCircleIcon,
    UserGroupIcon,
    UsersIcon,
    QueueListIcon,
    CalendarIcon
} from '@heroicons/react/24/solid'

import { usePublicUrl } from '/lib/hooks/usePublicUrl'

import Header from '/components/header/Header'

import AboutSection from '/components/about/AboutSection'
import AboutHeading from '/components/about/AboutHeading'
import AboutButton from '/components/about/AboutButton'
import AboutBallotBox from '/components/about/AboutBallotBox'
import AboutFooter from '/components/about/AboutFooter'

import GoogleBadge from '/assets/get-it-on-google-play.png'
import AppleBadge from '/assets/download-from-app-store.svg'

import './WelcomeSplash.css'

export const GOOGLE_PLAY_URL = 'https://play.google.com/store/apps/details?id=social.communities'
export const APP_STORE_URL = 'https://apps.apple.com/app/communities-social/id6751424847'

/**
 * The welcome page: what the web shows someone who isn't logged in.
 *
 * It opens with the case for Communities, shows who it's accountable to and
 * what it's built for, then asks them to join: sign up, log in, or get the
 * app. The About menu closes the page, for anyone who wants to learn more.
 * Logging in happens on the login page.
 *
 * @returns {JSX.Element}
 */
const WelcomeSplash = function() {
    const publicUrl = usePublicUrl()

    // The site header goes outside <main>, as in the other layouts, so it's
    // the page's banner landmark; <main> holds the page's own content, and
    // the About menu after it is the page's footer.
    return (
        <div id="welcome" className="welcome-splash">
            <Header transparent />
            <main className="welcome-splash__body">

                { /* ========== Opening ========== */ }
                <section className="welcome-splash__hero" aria-labelledby="welcome-splash-heading">
                    <AboutHeading
                        id="welcome-splash-heading"
                        level={1}
                        size="hero"
                        align="center"
                        title="A social network"
                        subtitle="you can trust"
                    />
                    <p className="welcome-splash__lede">
                        Social media was built to connect us. Then ads,
                        algorithms, and billionaires came between us. We're
                        building Communities into a cooperative to keep it in <em>your</em> hands.
                    </p>
                    <div className="welcome-splash__buttons">
                        <AboutButton to="/register" size="big">Sign up</AboutButton>
                        <AboutButton to="/login" type="outline" size="big">Log in</AboutButton>
                    </div>
                    <img
                        className="welcome-splash__phone-app"
                        src={publicUrl('/about/phone-app-image.png')}
                        alt="The Communities app on a phone, showing a friend's post."
                    />
                </section>

                { /* ========== Accountable to you ========== */ }
                <section className="welcome-splash__section welcome-splash__accountable" aria-labelledby="welcome-splash-accountable-heading">
                    <div className="welcome-splash__section__inner">
                        <div className="welcome-splash__frame">
                            <h2 id="welcome-splash-accountable-heading" className="welcome-splash__heading">
                                <span className="welcome-splash__section-heading">Accountable</span>
                                { ' ' }
                                <span className="welcome-splash__section-subheading">to you</span>
                            </h2>
                            <div className="welcome-splash__section-bullets">
                                <Link className="welcome-splash__section-bullet" to="/about#governed-not-owned">
                                    <span className="welcome-splash__icon"><DocumentTextIcon /></span><span><strong>Governed by users and workers</strong>. You can trust it because you will control it.</span>
                                </Link>
                                <Link className="welcome-splash__section-bullet" to="/about#funded-by-you">
                                    <span className="welcome-splash__icon"><HeartIcon /></span><span><strong>Funded by user donations</strong>. You control it because you help fund it.</span>
                                </Link>
                                <Link className="welcome-splash__section-bullet" to="/about#made-for-people">
                                    <span className="welcome-splash__icon"><XCircleIcon /></span><span><strong>No ads and no tracking</strong>. No incentive to addict you.</span>
                                </Link>
                                <Link className="welcome-splash__section-bullet" to="/about#it-cant-be-sold">
                                    <span className="welcome-splash__icon"><CurrencyDollarIcon /></span><span><strong>No billionaire control</strong>. Never will be.</span>
                                </Link>
                            </div>
                        </div>
                        <div className="welcome-splash__frame welcome-splash__frame__image">
                            <AboutBallotBox className="welcome-splash__ballot-box" />
                        </div>
                    </div>
                </section>

                { /* ========== Built for connection ========== */ }
                <section className="welcome-splash__section welcome-splash__features" aria-labelledby="welcome-splash-features-heading">
                    <div className="welcome-splash__section__inner">
                        <div className="welcome-splash__frame welcome-splash__frame__image">
                            <img
                                className="welcome-splash__phone-app-group"
                                src={publicUrl('/about/phone-app-group-image.png')}
                                alt="The Communities app on a phone, showing a list of groups."
                            />
                        </div>
                        <div className="welcome-splash__frame">
                            <h2 id="welcome-splash-features-heading" className="welcome-splash__heading">
                                <span className="welcome-splash__section-heading">Built for Connection</span>
                                { ' ' }
                                <span className="welcome-splash__section-subheading">not distraction</span>
                            </h2>
                            <div className="welcome-splash__section-bullets">
                                <div className="welcome-splash__section-bullet">
                                    <span className="welcome-splash__icon"><UsersIcon /></span><span><strong>Friends not followers</strong> to connect you with people you actually know.</span>
                                </div>
                                <div className="welcome-splash__section-bullet">
                                    <span className="welcome-splash__icon"><QueueListIcon/></span><span><strong>Long form posts</strong> let you fully express yourself.</span>
                                </div>
                                <div className="welcome-splash__section-bullet">
                                    <span className="welcome-splash__icon"><UserGroupIcon /></span><span><strong>Groups</strong> let you build community and organize.</span>
                                </div>
                                <div className="welcome-splash__section-bullet">
                                    <span className="welcome-splash__icon"><CalendarIcon /></span><span><strong>Events</strong> to help you gather in the real world. (<em>Coming soon!</em>)</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                { /* ========== Join us ========== */ }
                <AboutSection
                    background="navy"
                    className="welcome-splash__join"
                    innerClassName="welcome-splash__join-inner"
                    labelledBy="welcome-splash-join-heading"
                >
                    <AboutHeading
                        id="welcome-splash-join-heading"
                        level={2}
                        size="large"
                        align="center"
                        inverse={true}
                        title="Come join us"
                        subtitle="and help shape it"
                    />
                    <p className="welcome-splash__join-text">The cooperative is just getting started. Be part of it.</p>
                    <div className="welcome-splash__buttons welcome-splash__join-buttons">
                        <AboutButton to="/register" size="big">Sign up</AboutButton>
                        <AboutButton to="/login" type="inverse" size="big">Log in</AboutButton>
                    </div>
                    <p className="welcome-splash__join-label">Or get the app</p>
                    <div className="welcome-splash__store-badges">
                        <a href={GOOGLE_PLAY_URL} className="welcome-splash__store-badge"><img src={GoogleBadge} alt="Get it on Google Play" /></a>
                        <a href={APP_STORE_URL} className="welcome-splash__store-badge"><img src={AppleBadge} alt="Download on the App Store" /></a>
                    </div>
                </AboutSection>
            </main>

            { /* ========== Learn more ========== */ }
            <AboutFooter />
        </div>
    )
}

export default WelcomeSplash
