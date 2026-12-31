/**
 * @jest-environment jsdom
 */
/******************************************************************************
 * The FAQ page: every question shows its short answer, opens to its full
 * answer, can be found by searching, and opens when a link points to it.
 ******************************************************************************/

import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter, Routes, Route, useNavigate } from 'react-router-dom'

import FrequentlyAskedQuestions, {
    normalizeForSearch,
    getSearchText
} from '/pages/about/views/FrequentlyAskedQuestions'
import { FAQ_TOPICS } from '/pages/about/views/FrequentlyAskedQuestionsContent'

// react-markdown only ships as an ES module, which Jest doesn't transform.
// The answers' Markdown is rendered as plain text.
jest.mock('react-markdown', () => function ReactMarkdown({ children }) {
    return <span className="markdown">{ children }</span>
})

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const QUESTIONS = FAQ_TOPICS.flatMap((topic) => topic.questions)

describe('FrequentlyAskedQuestions', function() {

    let container = null
    let root = null
    let navigate = null

    beforeEach(function() {
        container = document.createElement('div')
        document.body.appendChild(container)
        root = createRoot(container)
    })

    afterEach(async function() {
        await act(async () => root.unmount())
        container.remove()
        navigate = null
    })

    /**
     * Keep the router's navigate, so a test can follow a link.
     *
     * @returns {null}
     */
    const NavigateCatcher = function() {
        navigate = useNavigate()
        return null
    }

    /**
     * Render the FAQ page at `path`.
     *
     * @param {string} path The page's path, with any hash.
     *
     * @returns {Promise<void>}
     */
    const renderAt = async function(path) {
        await act(async () => root.render(
            <MemoryRouter initialEntries={[ path ]}>
                <NavigateCatcher />
                <Routes>
                    <Route path="/about/faq" element={ <FrequentlyAskedQuestions /> } />
                </Routes>
            </MemoryRouter>
        ))
    }

    /**
     * Type into the search.
     *
     * @param {string} value What to search for.
     *
     * @returns {Promise<void>}
     */
    const search = async function(value) {
        const input = container.querySelector('input[type="search"]')
        const setValue = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
        await act(async () => {
            setValue.call(input, value)
            input.dispatchEvent(new Event('input', { bubbles: true }))
        })
    }

    const shownIds = () => Array.from(container.querySelectorAll('.about-question')).map((element) => element.id)
    const isOpen = (id) => container.querySelector(`#${id}-answer`).hidden === false
    const status = () => container.querySelector('[role="status"]').textContent

    it('Should show every question with its short answer, all closed', async function() {
        await renderAt('/about/faq')

        expect(container.querySelector('h1 .about-heading__title').textContent).toBe('Questions?')
        expect(container.querySelectorAll('nav[aria-label="About"]').length).toBe(1)

        expect(shownIds()).toEqual(QUESTIONS.map((question) => question.id))
        for (const question of QUESTIONS) {
            const element = container.querySelector(`#${question.id}`)
            expect(element.querySelector('.about-question__short').textContent).toBe(question.shortAnswer)
            expect(isOpen(question.id)).toBe(false)
        }

        const topics = Array.from(container.querySelectorAll('h2.faq-view__topic-title')).map((element) => element.textContent)
        expect(topics).toEqual(FAQ_TOPICS.map((topic) => topic.title))
        expect(status()).toBe('')
    })

    it('Should open and close a question', async function() {
        await renderAt('/about/faq')

        const button = container.querySelector('#how-is-it-funded button')
        await act(async () => button.click())
        expect(isOpen('how-is-it-funded')).toBe(true)
        expect(isOpen('what-is-a-cooperative')).toBe(false)
        expect(container.querySelector('#how-is-it-funded-answer').textContent).toContain('sliding scale subscription')

        await act(async () => button.click())
        expect(isOpen('how-is-it-funded')).toBe(false)
    })

    it('Should open the question a link points to', async function() {
        await renderAt('/about/faq#is-it-open-source')

        expect(isOpen('is-it-open-source')).toBe(true)
        expect(isOpen('what-is-a-cooperative')).toBe(false)
    })

    it('Should open the question a link points to on the same page, and keep the others open', async function() {
        await renderAt('/about/faq')
        await act(async () => container.querySelector('#what-is-a-cooperative button').click())

        await act(async () => navigate('/about/faq#why-non-profit'))

        expect(isOpen('why-non-profit')).toBe(true)
        expect(isOpen('what-is-a-cooperative')).toBe(true)
    })

    it('Should ignore a link to something that is not a question', async function() {
        await renderAt('/about/faq#funding')

        for (const question of QUESTIONS) {
            expect(isOpen(question.id)).toBe(false)
        }
    })

    it.each([ '#1', '#how-is-it-funded?a=b', '#%', '#100%', '#%E0%A4%A' ])('Should show every question, closed, for a link ending in %s', async function(hash) {
        await renderAt(`/about/faq${hash}`)

        expect(shownIds()).toEqual(QUESTIONS.map((question) => question.id))
        for (const question of QUESTIONS) {
            expect(isOpen(question.id)).toBe(false)
        }
    })

    it('Should find questions by their question, short answer, or full answer', async function() {
        await renderAt('/about/faq')

        // The question.
        await search('open source')
        expect(shownIds()).toEqual([ 'is-it-open-source' ])
        expect(status()).toBe(`1 of ${QUESTIONS.length} questions matches.`)

        // The short answer, ignoring case.
        await search('ENSHITTIFICATION')
        expect(shownIds()).toEqual([ 'is-it-federated-or-decentralized' ])

        // Only the full answer, and only the link's text, not its address.
        await search('sliding scale')
        expect(shownIds()).toEqual([ 'how-is-it-funded' ])
        await search('github')
        expect(shownIds()).toEqual([])
    })

    it('Should only show the topics with a matching question', async function() {
        await renderAt('/about/faq')

        await search('tax-deductible')

        const topics = Array.from(container.querySelectorAll('h2.faq-view__topic-title')).map((element) => element.textContent)
        expect(topics).toEqual([ 'Funding' ])
    })

    it('Should match questions that have all of the words, in any order', async function() {
        await renderAt('/about/faq')

        // "facilitator" comes after "workers" in the answer.
        await search('facilitator workers')
        expect(shownIds()).toEqual([ 'how-will-it-be-governed' ])

        await search('workers zebra')
        expect(shownIds()).toEqual([])
    })

    it('Should count the matches', async function() {
        await renderAt('/about/faq')

        await search('cooperative')
        const count = shownIds().length
        expect(count).toBeGreaterThan(1)
        expect(count).toBeLessThan(QUESTIONS.length)
        expect(status()).toBe(`${count} of ${QUESTIONS.length} questions match.`)
    })

    it('Should say when nothing matches, and show everything again when the search is cleared', async function() {
        await renderAt('/about/faq')

        await search('quantum zebra')
        expect(shownIds()).toEqual([])
        expect(status()).toBe(`0 of ${QUESTIONS.length} questions match.`)
        expect(container.querySelector('.faq-view__empty').textContent).toContain('No questions match \u201cquantum zebra\u201d.')

        await search('   ')
        expect(shownIds().length).toBe(QUESTIONS.length)
        expect(container.querySelector('.faq-view__empty')).toBeNull()
        expect(status()).toBe('')
    })

    it('Should keep a question open while a search hides it', async function() {
        await renderAt('/about/faq')
        await act(async () => container.querySelector('#what-is-a-cooperative button').click())

        await search('enshittification')
        expect(container.querySelector('#what-is-a-cooperative')).toBeNull()

        await search('')
        expect(isOpen('what-is-a-cooperative')).toBe(true)
    })

    it('Should point to where to ask anything else', async function() {
        await renderAt('/about/faq')

        const links = Array.from(container.querySelectorAll('.faq-view__still a')).map((element) => element.getAttribute('href'))
        expect(links).toEqual([ '/group/communities-feedback-and-discussion', 'mailto:contact@communities.social' ])
    })

    describe('FAQ_TOPICS', function() {
        it('Should give every question a unique id, a short answer, and a full answer', function() {
            const ids = QUESTIONS.map((question) => question.id)
            expect(new Set(ids).size).toBe(ids.length)

            const topicIds = FAQ_TOPICS.map((topic) => topic.id)
            for (const question of QUESTIONS) {
                expect(question.id).toMatch(/^[a-z0-9-]+$/)
                expect(topicIds).not.toContain(question.id)
                expect(question.question.trim()).not.toBe('')
                expect(question.shortAnswer.trim()).not.toBe('')
                expect(question.answer.trim()).not.toBe('')
            }
        })
    })

    describe('normalizeForSearch()', function() {
        it('Should lower case, drop accents and punctuation, and straighten apostrophes', function() {
            expect(normalizeForSearch('  Who OWNS this?  ')).toBe('who owns this')
            expect(normalizeForSearch('Coöperative, café')).toBe('cooperative cafe')
            expect(normalizeForSearch('We\u2019re here')).toBe('we\'re here')
            expect(normalizeForSearch('$10/month, 10%')).toBe('$10 month 10%')
        })
    })

    describe('getSearchText()', function() {
        it('Should keep a link\'s text and drop its address and the Markdown', function() {
            const text = getSearchText({
                question: 'Q?',
                shortAnswer: 'Short, in the [Terms](/about/tos).',
                answer: 'Read the **[operating agreement](/about/operating-agreement)**.'
            })

            expect(text).toBe('q short in the terms read the operating agreement')
        })
    })
})
