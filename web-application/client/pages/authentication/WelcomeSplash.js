import React from 'react'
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

import LoginForm from '/components/authentication/LoginForm'
import Card from '/components/ui/Card'

import GoogleBadge from '/assets/get-it-on-google-play.png'
import AppleBadge from '/assets/download-from-app-store.svg'

import './WelcomeSplash.css'

const WelcomeSplash = function() {
    const host = useSelector((state) => state.system.host)

    let phoneAppImage = null
    let phoneAppGroupImage = null
    let noGroupIcon = null
    let cancelIcon = null
    let noBillionaires = null
    let workersAndUsers = null
    let donationFunded = null
    try {
        phoneAppImage = new URL('./phone-app-image.png', host)
        phoneAppGroupImage = new URL('./phone-app-group-image.png', host)
        noGroupIcon = new URL('./no-group-icon.png', host)
        cancelIcon = new URL('./cancel-icon.svg', host)
        noBillionaires = new URL('./no-billionaires.svg', host)
        workersAndUsers = new URL('./governed.svg', host)
        donationFunded = new URL('./donation-funded.svg', host)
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
                    <div className="welcome-splash__frame">
                        <div className="welcome-splash__intro-heading">
                            A social network
                        </div>
                        <div className="welcome-splash__intro-subheading">
                            you can trust
                        </div>
                        <div className="welcome-splash__section-bullets">
                            <div className="welcome-splash__section-bullet">
                                <span className="welcome-splash__icon"><DocumentTextIcon /></span><span><strong>Governed by users and workers</strong>. You can trust it because you control it.</span>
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
                <div className="welcome-splash__section">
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
                <div className="welcome-splash__login">
                    <div className="welcome-splash__login-wrapper">
                        <Card className="welcome-splash__login-card">
                            <LoginForm />
                        </Card>
                    </div>
                    <div className="welcome-splash__store-badges">
                        <div className="welcome-splash__store-badge-grid">
                            <a href="https://play.google.com/store/apps/details?id=social.communities" className="welcome-splash__google-store"><img src={GoogleBadge} /></a>
                            <a href="https://apps.apple.com/app/communities-social/id6751424847" className="welcome-splash__apple-store"><img src={AppleBadge} /></a>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    )
}

export default WelcomeSplash
