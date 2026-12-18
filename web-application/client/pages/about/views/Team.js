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

import logger from '/logger'

import Card from '/components/ui/Card'

import './Team.css'

const Team = function({}) {
    const host = useSelector((state) => state.system.host)

    let danielBingham = null
    let nathalieMarechal = null
    let nateJohnson = null
    let hollieHirst = null
    try {
        danielBingham = new URL('/team/daniel-bingham-profile.jpg', host)
        nathalieMarechal = new URL('/team/nathalie-marechal.jpg', host)
        nateJohnson = new URL('/team/nate-johnson.jpg', host)
        hollieHirst = new URL('/team/hollie-hirst.jpg', host)
    } catch (error) {
        logger.error(error)
    }

    return (
        <div className="team-view">
            <article id="team-view__team">
                <h1>Team</h1>

                <Card id="team-view__team-member__daniel-bingham" className="team-view__team__member">
                    <img src={danielBingham.href} className="team-view__team-member__profile" />
                    <h2 className="team-view__team-member__name">Daniel Bingham</h2>
                    <div className="team-view__team-member__title">Founder, Lead Developer</div>
                    <div className="team-view__team-member__biography">
                        <p>
                            <a href="https://theroadgoeson.com" target="_blank">Daniel Bingham</a> is an experienced software engineer,
                            engineering leader, activist, and cooperator.  He
                            learned to code at age 13 and has been a full stack
                            software engineer for over 16 years.  He's worked at
                            companies as diverse as GE, EllisLab, Ceros, and Flexa.
                            At EllisLab, he worked on <a href="https://expressionengine.com/" target="_blank">ExpressionEngine</a>, a highly
                            flexible CMS system. At <a href="https://www.ceros.com/" target="_blank">Ceros</a>, he joined a venture
                            funded startup building a powerful creative design
                            platform as Engineer #4, eventually becoming Director
                        of DevOps after founding and leading their DevOps team.
                        </p>
                        <p>
                            When not writing code, Daniel is an activist, municipal
                            policy advocate, and cooperator.  He has been an
                            activist going back to Occupy and has participated in
                            multiple local activism campaigns. He's an
                            experienced cooperator, having helped to organize a
                            reform movement in support of a union drive in
                            his local <a href="https://bloomingfoods.coop/" target="_blank">grocery cooperative</a>, and serving as
                            Board President of a
                            501(c)3 <a href="https://bloomingtoncooperative.org/" target="_blank">housing cooperative</a> for three years. He's been
                            deeply involved in his municipal government, serving on
                            the transition team of former mayor John
                            Hamilton, acting as Co-chair of Bloomington's Task
                            Force on Government Innovation, and running for <a href="https://bsquarebulletin.com/2019-bloomington-primary-council-candidate-district-2-daniel-bingham/" target="_blank">Bloomington City Council</a>.
                        </p>
                    </div>

                </Card>
            </article>

            <article id="team-view__advisory-board">
                <h1>Advisory Board</h1>

                <Card id="team-view__advisory-board__nathalie-marechal" className="team-view__advisory-board__member">
                    <img src={nathalieMarechal.href} className="team-view__team-member__profile" />
                    <h2 className="team-view__team-member__name">Nathalie Maréchal</h2>
                    <div className="team-view__advisory-board__member-biography">
                        <p>
                            Dr. Nathalie Maréchal studies technofascism and how
                            we fight back, the subject of her newsletter, We
                            Could Have Nice Things. She is a Technology & Human
                            Rights Fellow at the Harvard Kennedy School’s Carr-Ryan
                            Center for Human Rights for the 2026-2027 academic
                            year, and serves on the Board of Directors of Check My Ads
                            and the Advisory Councils of the Coalition for Independent
                            Technology Research and of Open Media, in addition to the
                            Communities Advisory Board. She is also a regular
                            contributor to Tech Policy Press.
                        </p>
                        <p>
                            Dr. Maréchal holds a PhD in Communication from the
                            University of Southern California, and has held
                            senior leadership positions at Ranking Digital Rights,
                            the Center for Democracy & Technology, and the Institute
                            for Information, the Internet & Democracy at Northeastern
                            University. Dr. Maréchal lives in Washington, DC with her
                            family.
                        </p>
                    </div>
                </Card>

                <Card id="team-view__advisory-board__nate-johnson" className="team-view__advisory-board__member">
                    <img src={nateJohnson.href} className="team-view__team-member__profile" />
                    <h2 className="team-view__team-member__name">Nate Johnson</h2>
                    <div className="team-view__advisory-board__member-biography">
                        <p>
                            Nate Johnson is a systems and cybersecurity
                            engineer and consultant based in Bloomington,
                            Indiana. For over 25 years he has worked across
                            higher education, software delivery and fintech,
                            including many years as Lead Security Analyst at
                            Thoughtworks. He has also served on the boards of
                            directors of several local not-for-profit
                            organizations, with a focus on governance and
                            communications.
                        </p>
                        <p>
                            Nate joined the Communities Advisory Board because he believes that
                            collaborating and organizing effectively requires control over our own
                            comms channels. When groups depend on platforms owned by others, the
                            tools they rely on most can be changed or taken away just as they
                            begin to make a difference. He wants to help Communities succeed and
                            prosper by bringing his domain expertise in security and privacy to
                            the table, along with a commitment to good governance. When he's not
                            working, Nate is a parent who enjoys Bloomington's live music scene.
                        </p>
                    </div>
                </Card>

                <Card id="team-view__advisory-board__hollie-hirst" className="team-view__advisory-board__member">
                    <img src={hollieHirst.href} className="team-view__team-member__profile" />
                    <h2 className="team-view__team-member__name">Hollie Hirst</h2>
                    <div className="team-view__advisory-board__member-biography">
                        <p>
                            Hollie Hirst is the Founder and Executive Director
                            of the AhHAH! Foundation and a lifelong champion of
                            social and environmental justice. Hollie earned her
                            undergraduate degree from Indiana University with a
                            concentration in Human and Behavioral Sciences and
                            then studied organizational management and
                            development (OMD) at Fielding Graduate University.
                            While at Fielding, her studies concentrated on
                            Self-Organizing, Group processes, Systems Theory,
                            Chaos Theory and the like. In 2007 she completed
                            all academic requirements in order to earn her
                        degree in OMD.
                        </p>
                        <p>
                            Hollie's early years were spent roaming the woods and corn fields surrounding
                            her home in Central Indiana, as well as working in
                            the family business. By the time she was in her
                            late teens she had worked at every level of the
                            business, which informed much of what she would go on to
                            study, value and contribute. In the early 2000's Hollie
                            continued to self educate in, advocate for, and support:
                            sustainability, residential and organizational
                            cooperatives, intercultural communications, and a wide
                            range of services and support around trauma and recovery.
                            In 1991 she was a founding member of the Bloomington Peace
                            and Justice Center. In 2009 Hollie earned her certification
                            in trauma-informed yoga. In addition, she has served as a
                            student mentor for Experience Educate (2006-8) and
                            volunteer coordinator at the Tibetan Mongolian Buddhist
                            Cultural Center (2011). From 2007-2011 Hollie was a legal
                            advocate and trauma informed yoga instructor for
                            Safehouse Progressive Alliance for Nonviolence (SPAN)
                            and was a member of their Domestic Abuse Response
                            Team (DART) in 2010. Hollie also served as a rape
                            crisis counselor at Moving to End Sexual Assault
                            (MESA).  Today, Hollie advocates for the
                            regenerative societies as well as addresses the
                            ever widening wealth gap through ecosystem building for
                            worker-run co-ops and shared equity co-housing. Hollie
                            lives and works in the rolling hills and forests of
                            Southern Indiana.
                        </p>
                    </div>
                </Card>

                <Card id="join-the-advisory-board" className="team-view__advisory-board__recruitment">
                    <h2>Join our Advisory Board</h2>
                    <p>
                        We are recruiting a volunteer Advisory Board to help
                        develop the cooperative.
                    </p>
                    <p>
                        We're looking for people with knowledge of and experience in tech, nonprofits, cooperatives, software and social media ethics, social media health, dialog and deliberation, and more.  We're also interested in chatting with anyone who's down to help!
                    </p>
                    <p>
                        The Advisory Board will:
                    </p>
                    <ul>
                        <li>Help form the nonprofit to house the democracy.</li>
                        <li>Help write the bylaws that will form the cooperative's constitution.</li>
                        <li>Help fundraise to further develop the platform.</li>
                        <li>Help spread the word and market the platform.</li>
                    </ul>
                    <p>
                        The time commitment is flexible beyond a minimum of a single two-hour meeting per month.
                    </p>
                    <p>
                        If you're interested, reach out to <a href="mailto:contact@communities.social">contact@communities.social</a>. Share your background and why you're interested in helping!
                    </p>
                </Card>
            </article>
        </div>
    )


}

export default Team
