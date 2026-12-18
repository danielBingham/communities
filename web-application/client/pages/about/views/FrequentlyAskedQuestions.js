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
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

import {
    ChatBubbleLeftRightIcon,
    DevicePhoneMobileIcon,
    HeartIcon,
    ScaleIcon
} from '@heroicons/react/24/solid'

import AboutMasthead from '/components/about/AboutMasthead'
import AboutSearch from '/components/about/AboutSearch'
import AboutQuestion from '/components/about/AboutQuestion'
import AboutMarkdown from '/components/about/AboutMarkdown'

import { FAQ_TOPICS } from './FrequentlyAskedQuestionsContent'

import './FrequentlyAskedQuestions.css'

const TOPIC_ICONS = {
    'scale': ScaleIcon,
    'heart': HeartIcon,
    'device-phone-mobile': DevicePhoneMobileIcon
}

/**
 * Put text in the form searches compare: lower case, without accents, with
 * curly apostrophes made straight, and with anything else that isn't a letter
 * or number made a space.
 *
 * @param {string} text The text.
 *
 * @returns {string} The text, normalized.
 */
export const normalizeForSearch = function(text) {
    return text
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[\u2018\u2019]/g, "'")
        .replace(/[^a-z0-9'$%]+/g, ' ')
        .trim()
}

/**
 * Get the text of a question that a search looks in: the question, its short
 * answer, and its full answer, without the Markdown's link addresses and
 * formatting.
 *
 * @param {Object} question A question from FAQ_TOPICS.
 *
 * @returns {string} The question's text, normalized.
 */
export const getSearchText = function(question) {
    const answer = question.answer
        .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
        .replace(/[*_#>`]/g, ' ')

    return normalizeForSearch(`${question.question} ${question.shortAnswer} ${answer}`)
}

/**
 * Whether a question matches a search: it contains every word searched for.
 *
 * @param {Object} question A question from FAQ_TOPICS.
 * @param {string[]} words The words searched for, normalized.
 *
 * @returns {boolean}
 */
export const matchesSearch = function(question, words) {
    const text = getSearchText(question)
    return words.every((word) => text.includes(word))
}

/**
 * The Frequently Asked Questions page: a search, then the questions by topic.
 * Each question shows its short answer, and opens to show its full answer.
 *
 * A link to a question (/about/faq#how-is-it-funded) opens it; the page
 * scrolls to it on its own (see useScrollRestoration).
 *
 * @returns {JSX.Element}
 */
const FrequentlyAskedQuestions = function() {
    const location = useLocation()

    const [ search, setSearch ] = useState('')
    const [ openIds, setOpenIds ] = useState(() => new Set())

    // Open the question a link points to.
    useEffect(() => {
        const id = decodeURIComponent(location.hash.replace(/^#/, ''))
        const exists = FAQ_TOPICS.some((topic) => topic.questions.some((question) => question.id === id))
        if ( exists ) {
            setOpenIds((current) => new Set(current).add(id))
        }
    }, [ location.hash ])

    /**
     * Open a question, or close it if it's open.  Questions open and close
     * independently.
     *
     * @param {string} id The question's id.
     *
     * @returns {void}
     */
    const toggle = function(id) {
        setOpenIds((current) => {
            const next = new Set(current)
            if ( next.has(id) ) {
                next.delete(id)
            } else {
                next.add(id)
            }
            return next
        })
    }

    const words = normalizeForSearch(search).split(' ').filter((word) => word !== '')
    const isSearching = words.length > 0

    let total = 0
    let matched = 0
    const topics = []
    for (const topic of FAQ_TOPICS) {
        total += topic.questions.length
        const questions = isSearching ? topic.questions.filter((question) => matchesSearch(question, words)) : topic.questions
        matched += questions.length
        if ( questions.length === 0 ) {
            continue
        }

        const Icon = TOPIC_ICONS[topic.icon]
        topics.push(
            <section key={topic.id} className="faq-view__topic" aria-labelledby={topic.id}>
                <h2 id={topic.id} className="faq-view__topic-title">
                    { Icon && <span className="faq-view__topic-icon"><Icon aria-hidden="true" /></span> }
                    { topic.title }
                </h2>
                <div className="faq-view__questions">
                    { questions.map((question) => (
                        <AboutQuestion
                            key={question.id}
                            id={question.id}
                            question={question.question}
                            shortAnswer={question.shortAnswer}
                            isOpen={openIds.has(question.id)}
                            onToggle={() => toggle(question.id)}
                        >
                            <AboutMarkdown>{ question.answer }</AboutMarkdown>
                        </AboutQuestion>
                    )) }
                </div>
            </section>
        )
    }

    let status = ''
    if ( isSearching ) {
        status = matched === 1 ? `1 of ${total} questions matches.` : `${matched} of ${total} questions match.`
    }

    return (
        <div className="faq-view">
            <AboutMasthead headingId="faq-heading" title="Questions?" subtitle="We have honest answers">
                <AboutSearch
                    className="faq-view__search"
                    value={search}
                    onChange={setSearch}
                    label="Search the questions"
                />
                <p className="faq-view__hint">
                    The short answer to each is right here. Open any of them for the full one.
                </p>
            </AboutMasthead>

            <div className="faq-view__body">
                <p className="faq-view__status" role="status">{ status }</p>
                { topics }
                { isSearching && matched === 0 && (
                    <div className="faq-view__empty">
                        <p><strong>No questions match &ldquo;{ search.trim() }&rdquo;.</strong></p>
                        <p>Try other words, or ask us below.</p>
                    </div>
                ) }
            </div>

            <div className="faq-view__still">
                <ChatBubbleLeftRightIcon className="faq-view__still-icon" aria-hidden="true" />
                <div>
                    <h2 className="faq-view__still-title">Still have a question?</h2>
                    <p>
                        Ask it in the <Link to="/group/communities-feedback-and-discussion">Communities Feedback
                        and Discussion</Link> group, or email <a href="mailto:contact@communities.social">contact@communities.social</a>.
                    </p>
                </div>
            </div>
        </div>
    )
}

export default FrequentlyAskedQuestions
