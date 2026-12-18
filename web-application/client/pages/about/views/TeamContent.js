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

/******************************************************************************
 * The people on the Team page.
 *
 * Each person has:
 *  - id: their anchor, for links to them (/about/team#daniel-bingham).  Keep
 *    them stable: links elsewhere point at them.
 *  - name: their name.
 *  - role: their role.
 *  - photo: their photo's path in public/.  The founder's is a 4:5 portrait,
 *    640x800; the advisors' are squares, 400x400: twice the size they're
 *    shown at, for sharp screens.
 *  - bio: their bio, in Markdown.  Each bio describes a real person, so
 *    check with them before changing it.
 ******************************************************************************/

export const FOUNDER = {
    id: 'daniel-bingham',
    name: 'Daniel Bingham',
    role: 'Founder, Lead Developer',
    photo: '/about/team/daniel-bingham-portrait.jpg',
    bio: `
[Daniel Bingham](https://theroadgoeson.com) is an experienced software
engineer, engineering leader, activist, and cooperator. He learned to code
at age 13 and has been a full stack software engineer for over 16 years.
He's worked at companies as diverse as GE, EllisLab, Ceros, and Flexa. At
EllisLab, he worked on [ExpressionEngine](https://expressionengine.com/), a
highly flexible CMS system. At [Ceros](https://www.ceros.com/), he joined a
venture funded startup building a powerful creative design platform as
Engineer #4, eventually becoming Director of DevOps after founding and
leading their DevOps team.

When not writing code, Daniel is an activist, municipal policy advocate, and
cooperator. He has been an activist going back to Occupy and has
participated in multiple local activism campaigns. He's an experienced
cooperator, having helped to organize a reform movement in support of a
union drive in his local [grocery cooperative](https://bloomingfoods.coop/),
and serving as Board President of a 501(c)3 [housing
cooperative](https://bloomingtoncooperative.org/) for three years. He's been
deeply involved in his municipal government, serving on the transition team
of former mayor John Hamilton, acting as Co-chair of Bloomington's Task
Force on Government Innovation, and running for [Bloomington City
Council](https://bsquarebulletin.com/2019-bloomington-primary-council-candidate-district-2-daniel-bingham/).
`
}

export const ADVISORY_BOARD = [
    {
        id: 'nathalie-marechal',
        name: 'Nathalie Maréchal',
        role: 'Advisory Board',
        photo: '/about/team/nathalie-marechal-square.jpg',
        bio: `
Dr. Nathalie Maréchal studies technofascism and how we fight back, the
subject of her newsletter, We Could Have Nice Things. She is a Technology &
Human Rights Fellow at the Harvard Kennedy School’s Carr-Ryan Center for
Human Rights for the 2026-2027 academic year, and serves on the Board of
Directors of Check My Ads and the Advisory Councils of the Coalition for
Independent Technology Research and of Open Media, in addition to the
Communities Advisory Board. She is also a regular contributor to Tech Policy
Press.

Dr. Maréchal holds a PhD in Communication from the University of Southern
California, and has held senior leadership positions at Ranking Digital
Rights, the Center for Democracy & Technology, and the Institute for
Information, the Internet & Democracy at Northeastern University. Dr.
Maréchal lives in Washington, DC with her family.
`
    },
    {
        id: 'nate-johnson',
        name: 'Nate Johnson',
        role: 'Advisory Board',
        photo: '/about/team/nate-johnson-square.jpg',
        bio: `
Nate Johnson is a systems and cybersecurity engineer and consultant based in
Bloomington, Indiana. For over 25 years he has worked across higher
education, software delivery and fintech, including many years as Lead
Security Analyst at Thoughtworks. He has also served on the boards of
directors of several local not-for-profit organizations, with a focus on
governance and communications.

Nate joined the Communities Advisory Board because he believes that
collaborating and organizing effectively requires control over our own comms
channels. When groups depend on platforms owned by others, the tools they
rely on most can be changed or taken away just as they begin to make a
difference. He wants to help Communities succeed and prosper by bringing his
domain expertise in security and privacy to the table, along with a
commitment to good governance. When he's not working, Nate is a parent who
enjoys Bloomington's live music scene.
`
    },
    {
        id: 'hollie-hirst',
        name: 'Hollie Hirst',
        role: 'Advisory Board',
        photo: '/about/team/hollie-hirst-square.jpg',
        bio: `
Hollie Hirst is the Founder and Executive Director of the AhHAH! Foundation
and a lifelong champion of social and environmental justice. Hollie earned
her undergraduate degree from Indiana University with a concentration in
Human and Behavioral Sciences and then studied organizational management and
development (OMD) at Fielding Graduate University. While at Fielding, her
studies concentrated on Self-Organizing, Group processes, Systems Theory,
Chaos Theory and the like. In 2007 she completed all academic requirements
in order to earn her degree in OMD.

Hollie's early years were spent roaming the woods and corn fields
surrounding her home in Central Indiana, as well as working in the family
business. By the time she was in her late teens she had worked at every
level of the business, which informed much of what she would go on to study,
value and contribute. In the early 2000's Hollie continued to self educate
in, advocate for, and support: sustainability, residential and
organizational cooperatives, intercultural communications, and a wide range
of services and support around trauma and recovery. In 1991 she was a
founding member of the Bloomington Peace and Justice Center. In 2009 Hollie
earned her certification in trauma-informed yoga. In addition, she has
served as a student mentor for Experience Educate (2006-8) and volunteer
coordinator at the Tibetan Mongolian Buddhist Cultural Center (2011). From
2007-2011 Hollie was a legal advocate and trauma informed yoga instructor
for Safehouse Progressive Alliance for Nonviolence (SPAN) and was a member
of their Domestic Abuse Response Team (DART) in 2010. Hollie also served as
a rape crisis counselor at Moving to End Sexual Assault (MESA). Today,
Hollie advocates for the regenerative societies as well as addresses the
ever widening wealth gap through ecosystem building for worker-run co-ops
and shared equity co-housing. Hollie lives and works in the rolling hills
and forests of Southern Indiana.
`
    }
]
