import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'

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

import logger from '/logger'

import Header from '/components/header/Header'

import AboutSection from '/components/about/AboutSection'
import AboutHeading from '/components/about/AboutHeading'
import AboutButton from '/components/about/AboutButton'
import AboutCard from '/components/about/AboutCard'

import LoginForm from '/components/authentication/LoginForm'

import GoogleBadge from '/assets/get-it-on-google-play.png'
import AppleBadge from '/assets/download-from-app-store.svg'

import './WelcomeSplash.css'

/**
 * The welcome page: what the web shows someone who isn't logged in.  It
 * makes the case for Communities, and closes with a navy band where they can
 * sign up, get the app, or log in.
 *
 * @returns {JSX.Element}
 */
const WelcomeSplash = function() {
    const host = useSelector((state) => state.system.host)

    let phoneAppImage = null
    let phoneAppGroupImage = null
    try {
        phoneAppImage = new URL('./phone-app-image.png', host)
        phoneAppGroupImage = new URL('./phone-app-group-image.png', host)
    } catch (error) {
        logger.error(error)
    }

    // The site header goes outside <main>, as in the other layouts, so it's
    // the page's banner landmark; <main> holds the page's own content.
    return (
        <div id="welcome" className="welcome-splash">
            <Header transparent />
            <main className="welcome-splash__body">
                <div className="welcome-splash__intro welcome-splash__section">
                    <div className="welcome-splash__section__inner">
                        <div className="welcome-splash__frame">
                            <div className="welcome-splash__intro-heading">
                                A social network
                            </div>
                            <div className="welcome-splash__intro-subheading">
                                you can trust
                            </div>
                            <div className="welcome-splash__section-bullets">
                                <div className="welcome-splash__section-bullet">
                                    <span className="welcome-splash__icon"><DocumentTextIcon /></span><span><strong>Governed by users and workers</strong>. You can trust it because you will control it.</span>
                                </div>
                                <div className="welcome-splash__section-bullet">
                                    <span className="welcome-splash__icon"><HeartIcon /></span><span><strong>Funded by user donations</strong>. You control it because you help fund it.</span>
                                </div>
                                <div className="welcome-splash__section-bullet">
                                    <span className="welcome-splash__icon"><XCircleIcon /></span><span><strong>No ads and no tracking</strong>. No incentive to addict you.</span>
                                </div>
                                <div className="welcome-splash__section-bullet">
                                    <span className="welcome-splash__icon"><CurrencyDollarIcon /></span><span><strong>No billionaire control</strong>. Never will be.</span>
                                </div>
                            </div>
                        </div>
                        <div className="welcome-splash__frame welcome-splash__frame__image">
                            <img className="welcome-splash__phone-app" src={phoneAppImage?.href} />
                        </div>
                    </div>
                </div>
                <div className="welcome-splash__section">
                    <div className="welcome-splash__section__inner">
                        <div className="welcome-splash__frame welcome-splash__frame__image">
                            <img className="welcome-splash__phone-app-group" src={phoneAppGroupImage?.href} />
                        </div>
                        <div className="welcome-splash__frame">
                            <div className="welcome-splash__section-heading">
                                Built for Connection
                            </div>
                            <div className="welcome-splash__section-subheading">
                                not distraction
                            </div>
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
                </div>
                <AboutSection
                    background="navy"
                    className="welcome-splash__closing"
                    innerClassName="welcome-splash__closing-inner"
                    labelledBy="welcome-splash-closing-heading"
                >
                    <div className="welcome-splash__closing-pitch">
                        <AboutHeading
                            id="welcome-splash-closing-heading"
                            level={2}
                            size="section"
                            inverse={true}
                            title="Social media"
                            subtitle="we govern together"
                        />
                        <p className="welcome-splash__closing-text">New here? Sign up on the web, or get the app.</p>
                        <div className="welcome-splash__closing-buttons">
                            <AboutButton to="/register" size="big">Sign up</AboutButton>
                            <AboutButton to="/about" type="inverse" size="big">How it works</AboutButton>
                        </div>
                        <p className="welcome-splash__closing-label">Get the app</p>
                        <div className="welcome-splash__store-badges">
                            <a href="https://play.google.com/store/apps/details?id=social.communities" className="welcome-splash__store-badge"><img src={GoogleBadge} alt="Get it on Google Play" /></a>
                            <a href="https://apps.apple.com/app/communities-social/id6751424847" className="welcome-splash__store-badge"><img src={AppleBadge} alt="Download on the App Store" /></a>
                        </div>
                    </div>
                    <AboutCard raised={true} className="welcome-splash__login-card">
                        <h3 className="welcome-splash__login-heading">Log in to Communities</h3>
                        <LoginForm />
                    </AboutCard>
                </AboutSection>
            </main>
        </div>
    )
}

export default WelcomeSplash
