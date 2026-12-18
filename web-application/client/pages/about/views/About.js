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

import {
    UsersIcon,
    DocumentTextIcon,
    HeartIcon,
    ScaleIcon,
    BellSlashIcon,
    CodeBracketIcon,
    ComputerDesktopIcon,
    DevicePhoneMobileIcon
} from '@heroicons/react/24/solid'

import logger from '/logger'

import Button from '/components/ui/Button'
import Card from '/components/ui/Card'

import GoogleBadge from '/assets/get-it-on-google-play.png'
import AppleBadge from '/assets/download-from-app-store.svg'

import './About.css'

const About = function({}) {
    const host = useSelector((state) => state.system.host)

    let phoneAppImage = null
    try {
        phoneAppImage = new URL('./phone-app-image.png', host)
    } catch (error) {
        logger.error(error)
    }

    return (
        <div className="about-view">
            <h1>A social network built for people, <em>not profit.</em></h1>
            <div className="about-view__sub-title">
                Communities is a user-supported, ad-free social platform
                working towards becoming a non-profit, multi-stakeholder
                cooperative.
            </div>
            <Card className="about-view__intro">
                <div className="about-view__intro-grid">
                    <div className="about-view__intro-grid__text">
                        <h2>Back to the Beginning</h2>
                        <p>
                            Social media was invented to connect us. Then algorithms
                            and ads enshittified it into addiction and distraction.
                        </p>
                        <p>
                            Communities is reclaiming the social web for real
                            relationships and evolving it into a true digital
                            commons.
                        </p>
                    </div>
                    <div className="about-view__intro-grid__image">
                        <img src={phoneAppImage.href} />
                    </div>
                </div>
            </Card>
            <h2>Our Core Principles</h2>
            <div className="about-view__principles-grid">
                <Card className="about-view__principles-grid__card" noMobileFullscreen={true}>
                    <UsersIcon />
                    <h3>Social, Not Parasocial</h3>
                    <p>
                        Built on a Friend model, not followers. Designed for building community, not
                        audiences.
                    </p>
                </Card>
                <Card className="about-view__principles-grid__card" noMobileFullscreen={true}>
                    <DocumentTextIcon />
                    <h3>Governed, Not Owned</h3>
                    <p>
                        Collaboratively governed by
                        users and workers. Directly democratic accountability. Zero billionaires.
                    </p>
                </Card>
                <Card className="about-view__principles-grid__card" noMobileFullscreen={true}>
                    <HeartIcon />
                    <h3>User Supported</h3>
                    <p>
                        Voluntary subscription or one time
                        donations. Pay what you can, down to $0. Ad-free.
                    </p>
                </Card>
                <Card className="about-view__principles-grid__card" noMobileFullscreen={true}>
                    <ScaleIcon />
                    <h3>Built for Democracy</h3>
                    <p>
                        Tools to help people organize, find accurate
                        information, and foster healthy dialogue.
                    </p>
                </Card>
                <Card className="about-view__principles-grid__card" noMobileFullscreen={true}>
                    <BellSlashIcon />
                    <h3>Built for Mental Health</h3>
                    <p>
                        Intentionally designed not to addict you. No
                        unnecessary dopamine hits.
                    </p>
                </Card>
                <Card className="about-view__principles-grid__card" noMobileFullscreen={true}>
                    <CodeBracketIcon />
                    <h3>Open Source</h3>
                    <p>
                        Developed fully in the open for transparency and
                        accountability. Audit our code on <a href="https://github.com/danielbingham/communities">Github</a>.
                    </p>
                </Card>
            </div>
            <div className="about-view__availability">
                <h2>Available On</h2>
                <div className="about-view__availability__grid">
                    <Card className="about-view__availability__platform">
                        <h3><ComputerDesktopIcon /> Web</h3>
                        <p>
                            Access Communities on the web from your browser.
                        </p>
                        <p><Button type="success" href="/register">Join Today</Button></p>
                    </Card>
                    <Card className="about-view__availability__platform">
                        <h3><DevicePhoneMobileIcon /> Android</h3>
                        <p>Get Communities on Android in Google Play.</p>
                        <p>
                            <a href="https://play.google.com/store/apps/details?id=social.communities" className="welcome-splash__google-store"><img src={GoogleBadge} /></a>
                        </p>
                    </Card>
                    <Card className="about-view__availability__platform">
                        <h3><DevicePhoneMobileIcon /> iOS</h3>
                        <p>Get Communities on iOS in the Apple App Store.</p>
                        <p>
                            <a href="https://apps.apple.com/app/communities-social/id6751424847" className="welcome-splash__apple-store"><img src={AppleBadge} /></a>
                        </p>
                    </Card>
                </div>
            </div>
            <Card className="about-view__call-to-action">
                <div className="about-view__call-to-action__grid">
                    <div>
                        <h2>Social Media We Govern, Together</h2>
                        <p>Because we all fund it and govern it together, we can ensure it stays health, helpful, and ours -- forever.</p>
                    </div>
                    <div className="about-view__call-to-action__button">
                        <Button type="success" href="/register">
                            Join Communities
                        </Button>
                        <div className="about-view__call-to-action__subtext">
                            Free to join &bull; Supported by users
                        </div>
                    </div>
                </div>
            </Card>
        </div>
    )


}

export default About
