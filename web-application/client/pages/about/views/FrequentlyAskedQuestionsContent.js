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
                id: 'who-owns-this',
                question: 'Who owns this?',
                shortAnswer: 'Our founder, Daniel Bingham, for now. The goal is a nonprofit cooperative that no one owns.',
                answer: `
At the moment, Communities is owned by our founder, [Daniel
Bingham](/about/team#daniel-bingham), with an Operating Agreement that bars a
sale and requires a cooperative conversion. In the long run, the goal is to
make it a nonprofit, multi-stakeholder cooperative. That means no one will own
it and we will democratically govern it.
`
            },
            {
                id: 'how-is-it-structured',
                question: 'How is it currently structured?',
                shortAnswer: 'As an LLC with Daniel as its only member, under an operating agreement that forbids selling it and requires converting it to a cooperative.',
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
                id: 'what-is-a-multi-stakeholder-cooperative',
                question: 'What is a multi-stakeholder cooperative?',
                shortAnswer: 'A cooperative governed by more than one kind of member. Ours will be governed by its workers and its users.',
                answer: `
A multi-stakeholder cooperative is a cooperative that is governed by multiple
different classes of stakeholders.

Cooperatives are democratically governed businesses. They come in several
flavors.

The most common is the Consumer Cooperative. In consumer cooperatives, the
consumers purchase shares and democratically govern the cooperative through
their shares. Usually one share per person and one vote per share.

Grocery cooperatives and credit unions are two common forms of consumer
cooperatives.

Another common type is the Worker Cooperative, which is a business
democratically governed by its workers. Often one worker, one vote.

A multi-stakeholder cooperative defines different classes of member who
collaborate to govern the cooperative. Often some combination of workers,
consumers, and investors.

We're working towards a multi-stakeholder cooperative governed by its workers
and consumers (users).
`
            },
            {
                id: 'why-non-profit',
                question: 'Why non-profit?',
                shortAnswer: 'It only needs to be sustainable, and we want an institution we govern together, not property to be bought and sold.',
                answer: `
We aren't building this to make a profit. It just needs to be sustainable.

That means we need to cover the infrastructure costs and support a good living
for those who dedicate themselves to building and maintaining it full time.

We also don't want to deal with equity shares. We don't want people to have
buy-in to vote. We don't want people to be able to buy and sell shares.

We want it to be an institution that we all govern together, not property to be
bought and sold.

Given that, a nonprofit structure makes the most sense.

However, we'll have to see what is actually possible when we dig into the legal
research. Our goal is to form one of the 501(c) nonprofits, but we may discover
we need a multi-entity structure or that there isn't actually an applicable
501(c) structure we can fit into.

We'll work collaboratively and transparently with the community when we get
there, and ensure the community has a strong voice in the structure we wind up
with.
`
            },
            {
                id: 'how-will-it-be-governed',
                question: 'How will it be governed?',
                shortAnswer: "Democratically: half the board elected by workers and half by users. We'll work out the details in the open, with you.",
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
what you can", sliding scale subscription.

**You don't have to contribute to use the platform.** The scale goes to zero if
you need it to, but this will only work if enough people do their part and
contribute.

We're aiming for at least 10% of users to contribute an average of $10/month.
If we achieve that, we'll have a comfortable amount of breathing room and can
ensure that we can moderate this platform to the standard we all desire.

Currently about 6% of users are contributing an average of just under
$8/month. We can make that work, but it might be a little tight.

Not everyone can contribute, but if you can, please do!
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
