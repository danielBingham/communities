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
 * The FAQ's questions, by topic.
 *
 * Each question has:
 *  - id: its anchor, for links to it (/about/faq#how-is-it-funded).  Keep
 *    them stable: links elsewhere point at them.
 *  - question: the question.
 *  - shortAnswer: a sentence or two, shown whether or not it's open.
 *  - answer: the full answer, in Markdown.
 *
 * Each topic's icon is the name of an icon in TOPIC_ICONS, in
 * FrequentlyAskedQuestions.js.
 ******************************************************************************/

export const FAQ_TOPICS = [
    {
        id: 'ownership-and-governance',
        title: 'Ownership & governance',
        icon: 'scale',
        questions: [
            {
                id: 'what-is-a-cooperative',
                question: 'What is a cooperative?',
                shortAnswer: 'A cooperative is a democratically governed business.',
                answer: `
Cooperatives are democratically governed business structures. They've been
around for hundreds of years and come in a bunch of different flavors.

The most common type is the Consumer Cooperative, where consumers own and
govern the business. You might have a local grocery cooperative or credit
union. These are consumer cooperatives. In many parts of the country, electric
utilities are actually consumer cooperatives though their customers often don't
even realize it.

Another type is the Worker Cooperative, where workers own and govern the
business.  This is distinct from an employee owned business. To be an employee
owned business, a company just needs to be owned by a subset of employees and
not by investors. To be a worker cooperative, it need to be governed by its
workers.

Another form you might be familiar with is the Producer Cooperative, where a
bunch of businesses form a distribution cooperative to distribute their
products under a single label.

The key feature that makes it a cooperative is that it is democratically
governed.
`
            },
            {
                id: 'what-is-a-multi-stakeholder-cooperative',
                question: 'What is a multi-stakeholder cooperative?',
                shortAnswer: 'A cooperative governed by more than one kind of member. Ours will be governed by its workers and its users.',
                answer: `
A multi-stakeholder cooperative is a cooperative that is governed by multiple
different classes of stakeholders.

Cooperatives are democratically governed businesses. They are often formed
around a single stakeholder class: consumers, workers, or producers.

A multi-stakeholder cooperative allows different classes of member to
collaborate to govern the cooperative. Often some combination of workers,
consumers, and investors.

We're working towards a multi-stakeholder cooperative governed by its workers
and consumers (users).
`
            },
            {
                id: 'why-non-profit',
                question: 'Why non-profit?',
                shortAnswer: `We want an institution we govern together, not property to be bought and sold. We may not be able to fit the multi-stakeholder cooperative into a nonprofit under US law, in which case we'll look at other possibilities.`,
                answer: `
One of the ways both consumer and worker cooperatives fail and enshittify is
their membership decide to sell out, or in some cases the board has even sold
the cooperative out from under them. We want to prevent that
possibility and nonprofits can't be sold.

We also aren't trying to make a profit for any investors. We're trying to build
an institution that will work to make the world better by building software
that helps people. We just need to be sustainable, not profitable, and any
surplus we generate is going to be used to build additional cooperative
platforms.

If we want to bar a sale and we don't need to make a profit, that suggests a
nonprofit structure. But we need to do legal research to see if our
planned multistakeholder cooperative even fits in US 501(c)
nonprofit structures. If it doesn't, we may look at European
nonprofit structures or there are also some explicit
cooperative structures (Colorado has the LCA, for instance).

Our goal is a cooperative structure, governed by workers and users that isn't
owned by anyone (so it can't be sold) and that allows us to add legally
enforcable directly democratic accountability mechanisms. We'll keep you all in
the loop on our research and include you in decision making as we form the
cooperative.
`
            },
            {
                id: 'how-will-it-be-governed',
                question: 'How will it be governed?',
                shortAnswer: "As a respresentative democracy with half the board elected by the workers and half the board elected by the users. We'll add directly democratic accountability mechanisms: recall elections, referenda, and ratification.",
                answer: `
It will be governed democratically. We're still working out the exact
structure.

The current thinking is that half the board will be elected by and from the
workers and the other half will be elected by and from the users. With the
Executive Director serving as board facilitator and tie breaker.

We're also thinking about provisions for elements of direct democracy:
potentially a system of referenda. And ensuring any major decisions, including
modifying the by-laws, must be ratified by super-majorities of both the
membership and the workers.

Things like board size, board term, and how the elections will be run are still
being determined.

We'll be developing the democratic structure in the open and in collaboration
with the membership and workers when we get there. So if you stick around, you
can help us design and develop it!
`
            },

            {
                id: 'how-is-it-structured',
                question: 'How is it currently structured, while the cooperative is being built?',
                shortAnswer: 'As an LLC with our founder, Daniel Bingham, as its only member, under an operating agreement that forbids selling it and requires converting it to a cooperative.',
                answer: `
Communities is currently incorporated as Communities Social LLC with Daniel
Bingham as the sole member. The LLC is a temporary legal structure allowing us
to operate during our bootstrap phase. Our goal is to convert it to a
multi-stakeholder cooperative as soon as we can afford to do so.

Communities Social LLC is governed by an [operating agreement](/about/operating-agreement)
that prevents Daniel from selling it and legally requires us to convert
Communities into a cooperative as soon as we achieve financial sustainability,
defined as being able to pay our bills including a full time salary.
`
            },
            {
                id: 'when-does-it-become-a-cooperative',
                question: 'When does it become a cooperative, and how close are we?',
                shortAnswer: "The operating agreement requires we begin the transition upon achieving financial sustainability and gives us 30 months to complete it. We're starting the transition now, and will complete it as quickly as we can with the resources we have.",
                answer: `
The Operating Agreement legally requires us to start the cooperative conversion
when we achieve financial sustainability, defined as enough to cover our costs
and a full time software engineering salary for the founder. Once we achieve
financial sustainability, we have 6 months to begin the transition and 24
months after that to complete it.  It's defined that way to ensure we aren't
legally bound to a commitment we can't keep and to ensure we have the breathing
room to get the transition right.

We spent the last two years building the platform. As of December we have five
member volunteer Advisory Board. The Advisory Board is going to be starting the
transition: writing the constitution, researching nonprofit law to determine if
we can fit the multi-stakeholder structure in a nonprofit, getting community
feedback on all of it.
`
           },
            {
                id: 'how-strong-are-the-current-protections-against-a-sale',
                question: 'How strong are the current protections against a sale?',
                shortAnswer: `The Operating Agreement forbids a sale, requires a cooperative transition, and doesn't allow amendments that undermine the transition requirement. It's still not as strong as we'd like.`,
                answer: `
The LLC's Operating Agreement forbids a sale (except as part of the cooperative
conversion), requires conversion to a cooperative, and doesn't allow any
amendments that conflict with the cooperative conversion requirement. We did
our best with the resources available to us to make it "can't", but it's an
Operating Agreement. It's unclear just how legally binding those clauses are.
So the honest answer right now is "won't" be sold. We're committed to building
the cooperative, this is our life's work, and we will see it through.

As we build the cooperative, we'll be doing our best to ensure that the
structure we build cannot be sold. We'll be limited by what's actually possible
with in corporate and contract law, but we'll work to make the protections as
strong as we can make them with in the law.
`
           }
        ]
    },
    {
        id: 'funding',
        title: 'Funding',
        icon: 'heart',
        questions: [
            {
                id: 'how-is-it-funded',
                question: 'How is it funded?',
                shortAnswer: "By you. Pay what you can, all the way down to $0. You don't have to contribute to use it.",
                answer: `
By you. We're asking everyone who uses the platform to [contribute](/about/contribute)
to its upkeep, if you can. Think of it less as a donation and more as a "pay
what you can", sliding scale subscription. (Though one time donations are also welcome!)

**You don't have to contribute to use the platform.** The scale goes to zero if
you need it to, but this will only work if enough people do their part and
contribute.

We're aiming for at least 10% of users to contribute an average of $10/month.
If we achieve that, we'll have a comfortable amount of breathing room and can
ensure that we can moderate this platform to the standard we all desire.

Not everyone can contribute, but if you can, please do!
`
            },
            {
                id: 'where-did-your-start-up-funding-come-from',
                question: 'Where did your startup funding come from?',
                shortAnswer: "The funding for our initial development has come from Daniel Bingham, the Ah HAH! Foundation, and our community.",
                answer: `
So far, our startup funding has come from Daniel Bingham ($87k), the Ah HAH!
Foundation ($20k), and community contributions ($42k).
`
            },
            {
                id: 'will-you-raise-additional-funding',
                question: 'Will you raise additional funding from outside the community?',
                shortAnswer: "We might need to, yes. If we do, we will seek grants or loans that do not undermine or threaten the community's control of the cooperative.",
                answer: `
Our ideal is for 100% of the platform's funding to come from our community.
However, we're not there yet and it may not be possible to reach that point
without additional growth capital.

So we are currently exploring fundraising from aligned foundations and lenders.
A foundation grant or non-extractive loan from a cooperative lender would be
the next best thing to 100% community financing. One of the tasks for the
Advisory Board is going to be raising additional growth capital. Whatever
capital we do raise, we will ensure that it does not in any way threaten the
community's future control of the platform.
`
            },
            {
                id: 'what-is-the-funding-used-for',
                question: 'What is the funding used for?',
                shortAnswer: "Developing and maintaining the platform, funding the infrastructure it runs on, marketing and growing the platform, moderating the platform, and legal research to build the cooperative.",
                answer: `
The funding raised goes towards running the platform's infrastructure,
maintaining, securing and upgrading it. It goes towards development the
platform and building new features. It goes towards marketing the platform to
spread it and grow it. And it goes towards the legal fees required to form the
cooperative.


`
            }
        ]
    },
    {
        id: 'the-platform',
        title: 'The platform',
        icon: 'device-phone-mobile',
        questions: [
            {
                id: 'is-it-open-source',
                question: 'Is it Open Source?',
                shortAnswer: 'Yes, under the AGPL-3.0. Anyone can read and audit the code.',
                answer: `
Yes. It is [open source](https://github.com/danielbingham/communities) under the
[AGPL-3.0 license.](https://github.com/danielbingham/communities?tab=AGPL-3.0-1-ov-file#readme)

This is primarily for transparency, accountability, and contribution purposes,
but would also allow the platform to be forked as a last resort.
`
            },
            {
                id: 'is-it-federated-or-decentralized',
                question: 'Is it federated or decentralized with an open protocol?',
                shortAnswer: "No. Federated posts can't stay friends-only, so we're tackling enshittification with cooperative governance instead.",
                answer: `
It is not federated or decentralized.

You can't actually build a federated social platform that allows for
friends-only communication. The moment a post leaves an instance, you no longer
have control over what happens to it.

There are several other unsolved Very Hard Unsolved Problems in decentralized
and federated systems that need to be solved before they are usable enough for
many people.

So we're trying a different approach to solving for enshittification:
cooperative governance.
`
            },
            {
                id: 'what-about-interoperability-and-right-to-exit',
                question: 'What about interoperability and Right to Exit?',
                shortAnswer: "We plan to support interoperability with an old school Public API and Right to Exit with structured downloads of user's data. There are privacy issues we need to navigate in both.",
                answer: `
We do want to maintain an open platform, support interoperability (and allow
people to build on top of Communities), and we heartily support the Right to
Exit.

Currently, we plan to support interoperability with an old school Public API
that anyone can build on, but that still allows us to maintain strict privacy
standards for our users. Similarly, we plan to support Right to Exit with
structured data exports that allow people to take their data with them.

In both cases, there are privacy challenges. To give an example, if the
administrators of a private group want to export their group so they can import
it on another platform that poses privacy issues for every member of the group.
Our ideal would be every member of the group consents to the export in some
way, but that may not be practical. As we build these features, we'll work with
the community figure out where the right balance of interoperability, Right to
Exit, and privacy is.

Both the Public API and Data Export are on the long term Roadmap, but we need
prioritize features that let us reach sustainability first.
`
            },
            {
                id: 'what-is-healthy-social-media',
                question: 'What does it mean to try to build healthy social media?',
                shortAnswer: "It's built to help you connect, not to keep you scrolling: pages instead of infinite scroll, no pings for likes, friends instead of followers.",
                answer: `
It means we're intentionally trying to build a tool for building community,
maintaining connections, and having healthy, productive dialogs. We're *not*
trying to addict you so that we can sell your attention.

This has direct impacts on design decisions. Among the choices we've already
made:

- We use traditional paging instead of infinite scroll. This is to
  intentionally build in break points that might prompt you to put down the
  phone and walk away.
- We only notify you when there's something you might want to act on. This
  means we don't notify you for reactions or shares to your posts. We're trying
  to minimize the unnecessary dopamine hits.
- We use a friend model and not a follower model. The goal is to build real
  connections with people, not build audiences.
- We plan to build custom feeds to give you as much control as possible over
  your feeds, what you see and when.

There's a lot more we can do once we have the time to really dig into the
research. We'll keep looking for ways to make this critical communication tool
healthier, less distracting, and more useful.
`
            },
            {
                id: 'may-i-share-explicit-content',
                question: 'May I share sexually explicit, NSFW, or graphic content here?',
                shortAnswer: 'Not right now. In the long run, the community will decide.',
                answer: `
**Not right now.** In the long run, it will be up to the community to decide
whether to allow sexually explicit or graphic content.

There are a lot of moderation challenges that come with sexually explicit
content and a lot of nuance in how to potentially allow it while maintaining a
healthy and non-abusive community space.

We want to let the community form around the platform and become strong before
we tackle that challenging topic. We also don't have the resources or tools to
moderate it appropriately yet.

So for now **sexually explicit and graphic content is not allowed on
Communities**.
`
            }
        ]
    }
]
