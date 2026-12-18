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
    CodeBracketIcon
} from '@heroicons/react/24/solid'

import logger from '/logger'

import Card from '/components/ui/Card'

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
                        Built on a Friend model, not followers. Tools for Groups
                        and Events (coming soon) to build community, not
                        audiences.
                    </p>
                </Card>
                <Card className="about-view__principles-grid__card" noMobileFullscreen={true}>
                    <DocumentTextIcon />
                    <h3>Governed, Not Owned</h3>
                    <p>
                        A democratic cooperative governed collaboratively by
                        users and workers. 50/50 board. Zero billionaires.
                    </p>
                </Card>
                <Card className="about-view__principles-grid__card" noMobileFullscreen={true}>
                    <HeartIcon />
                    <h3>User Supported</h3>
                    <p>
                        Voluntary sliding scale subscription or one time
                        donations. Pay what you can, down to $0. 100% ad-free,
                        no investor strings.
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
                        accountability. Audit our code on Github.
                    </p>
                </Card>
            </div>
        </div>
    )


}

export default About
