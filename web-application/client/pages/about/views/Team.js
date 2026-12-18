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
import { CheckCircleIcon, EnvelopeIcon } from '@heroicons/react/24/solid'

import { usePublicUrl } from '/lib/hooks/usePublicUrl'

import AboutMasthead from '/components/about/AboutMasthead'
import AboutSection from '/components/about/AboutSection'
import AboutHeading from '/components/about/AboutHeading'
import AboutProfile from '/components/about/AboutProfile'
import AboutMarkdown from '/components/about/AboutMarkdown'

import { FOUNDER, ADVISORY_BOARD } from './TeamContent'

import './Team.css'

/**
 * What the Advisory Board will do.
 */
const ADVISORY_BOARD_WILL = [
    'Help form the nonprofit to house the democracy.',
    'Help write the bylaws that will form the cooperative\'s constitution.',
    'Help fundraise to further develop the platform.',
    'Help spread the word and market the platform.'
]

/**
 * The Team page: the founder, the Advisory Board, and a call to join the
 * board.
 *
 * Each person can be linked to by their id (/about/team#daniel-bingham),
 * and the call to join by #join-the-advisory-board.
 *
 * @returns {JSX.Element}
 */
const Team = function() {
    const publicUrl = usePublicUrl()

    return (
        <div className="team-view">
            <AboutMasthead headingId="team-heading" title="The people" subtitle="building it">
                <p className="team-view__lede">
                    For now, Communities is built by its founder, with help from a volunteer
                    advisory board. Once it's a cooperative, the plan is for its workers and its
                    users to elect its board.
                </p>
            </AboutMasthead>

            <AboutSection background="white" className="team-view__founder" innerClassName="team-view__inner">
                <AboutProfile
                    id={FOUNDER.id}
                    name={FOUNDER.name}
                    role={FOUNDER.role}
                    photo={publicUrl(FOUNDER.photo)}
                    size="feature"
                    level={2}
                >
                    <AboutMarkdown>{ FOUNDER.bio }</AboutMarkdown>
                </AboutProfile>
            </AboutSection>

            <AboutSection
                id="advisory-board"
                background="white"
                className="team-view__board"
                innerClassName="team-view__inner"
                labelledBy="advisory-board-heading"
            >
                <div className="team-view__board-header">
                    <AboutHeading
                        id="advisory-board-heading"
                        size="small"
                        title="Advisory Board"
                        subtitle="Volunteers helping develop the cooperative"
                    />
                </div>
                <div className="team-view__board-members">
                    { ADVISORY_BOARD.map((member) => (
                        <AboutProfile
                            key={member.id}
                            id={member.id}
                            name={member.name}
                            photo={publicUrl(member.photo)}
                            level={3}
                        >
                            <AboutMarkdown>{ member.bio }</AboutMarkdown>
                        </AboutProfile>
                    )) }
                </div>
            </AboutSection>

            <AboutSection
                id="join-the-advisory-board"
                background="navy"
                className="team-view__join"
                innerClassName="team-view__inner team-view__join-inner"
                labelledBy="join-the-advisory-board-heading"
            >
                <div className="team-view__join-text">
                    <AboutHeading
                        id="join-the-advisory-board-heading"
                        size="small"
                        title="Join our Advisory Board"
                        inverse
                    />
                    <p>We are recruiting a volunteer Advisory Board to help develop the cooperative.</p>
                    <p>
                        We're looking for people with knowledge of and experience in tech, nonprofits,
                        cooperatives, software and social media ethics, social media health, dialog
                        and deliberation, and more. We're also interested in chatting with anyone
                        who's down to help!
                    </p>
                </div>
                <div className="team-view__join-details">
                    <h3 className="team-view__join-list-title">The Advisory Board will</h3>
                    <ul className="team-view__join-list">
                        { ADVISORY_BOARD_WILL.map((item) => (
                            <li key={item}><CheckCircleIcon aria-hidden="true" /><span>{ item }</span></li>
                        )) }
                    </ul>
                    <p className="team-view__join-time">
                        The time commitment is flexible beyond a minimum of a single two-hour meeting
                        per month.
                    </p>
                    <p className="team-view__join-contact">
                        Share your background and why you're interested in helping!
                    </p>
                    <a className="team-view__email" href="mailto:contact@communities.social">
                        <EnvelopeIcon aria-hidden="true" />Email contact@communities.social
                    </a>
                </div>
            </AboutSection>
        </div>
    )
}

export default Team
