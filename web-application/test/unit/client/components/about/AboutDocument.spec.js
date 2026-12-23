/**
 * @jest-environment jsdom
 */
/******************************************************************************
 * A legal document on the About pages: its title and when it took effect,
 * how long it takes to read, its contents, then its sections, each with its
 * short version set apart from its text.
 ******************************************************************************/

import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'

import AboutDocument from '/components/about/AboutDocument'
import {
    getSectionLabel,
    getContentsNumber,
    countWords
} from '/components/about/AboutDocument/AboutDocument'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

/**
 * A document of about 460 words, for two minutes' reading.
 */
const DOCUMENT = {
    id: 'test-agreement',
    title: 'Test Agreement',
    documentTitle: 'The Test Agreement of Testing, LLC',
    effective: 'March 3, 2026',
    numbering: 'article',
    intro: <p id="intro">{ 'word '.repeat(300) }</p>,
    sections: [
        {
            id: 'article-i-first',
            number: 'I',
            title: 'First',
            short: <>The short version of the first.</>,
            body: <p id="first-body">{ 'word '.repeat(150) }</p>
        },
        {
            id: 'article-ii-second',
            number: 'II',
            title: 'Second',
            body: <p id="second-body">The second.</p>
        }
    ]
}

describe('AboutDocument', function() {

    let container = null
    let root = null

    beforeEach(function() {
        container = document.createElement('div')
        document.body.appendChild(container)
        root = createRoot(container)
    })

    afterEach(async function() {
        await act(async () => root.unmount())
        container.remove()
    })

    const renderDocument = async function(doc) {
        await act(async () => root.render(
            <MemoryRouter initialEntries={[ '/about/test' ]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                <AboutDocument document={doc} />
            </MemoryRouter>
        ))
    }

    it('Should open with the About menu, its title, when it took effect, and how long it takes to read', async function() {
        await renderDocument(DOCUMENT)

        expect(container.querySelectorAll('nav[aria-label="About"]').length).toBe(1)
        expect(container.querySelector('h1').textContent).toBe('Test Agreement')
        expect(container.querySelector('article').getAttribute('aria-labelledby')).toBe(container.querySelector('h1').id)

        const meta = container.querySelector('.about-document__meta').textContent
        expect(meta).toContain('Effective March 3, 2026')
        expect(meta).toContain('About 2 minutes to read')
    })

    it('Should list its contents, linking to each section', async function() {
        await renderDocument(DOCUMENT)

        const contents = container.querySelector('nav#contents')
        expect(contents.classList.contains('about-document__contents--article')).toBe(true)
        const links = Array.from(contents.querySelectorAll('a')).map((link) => [ link.getAttribute('href'), link.textContent ])
        expect(links).toEqual([
            [ '#article-i-first', 'Article IFirst' ],
            [ '#article-ii-second', 'Article IISecond' ]
        ])
    })

    it('Should show each section, its label over its title, with its short version set apart', async function() {
        await renderDocument(DOCUMENT)

        const sections = container.querySelectorAll('section.about-document__section')
        expect(sections.length).toBe(2)

        const first = container.querySelector('#article-i-first')
        expect(first.getAttribute('aria-labelledby')).toBe('article-i-first-heading')
        expect(first.querySelector('h2 .about-document__number').textContent).toBe('Article I')
        expect(first.querySelector('h2 .about-document__title').textContent).toBe('First')
        expect(first.querySelector('.about-document__short-label').textContent).toBe('Short version')
        expect(first.querySelector('.about-document__short-text').textContent).toBe('The short version of the first.')
        expect(first.querySelector('#first-body')).not.toBeNull()
        expect(first.querySelector('a.about-document__to-contents').getAttribute('href')).toBe('#contents')

        const second = container.querySelector('#article-ii-second')
        expect(second.querySelector('.about-document__short')).toBeNull()
        expect(second.querySelector('#second-body')).not.toBeNull()
    })

    it('Should leave unnumbered sections unnumbered', async function() {
        await renderDocument({
            ...DOCUMENT,
            numbering: undefined,
            sections: DOCUMENT.sections.map((section) => ({ ...section, number: undefined }))
        })

        expect(container.querySelector('nav#contents').classList.contains('about-document__contents--none')).toBe(true)
        expect(container.querySelector('.about-document__number')).toBeNull()
        expect(container.querySelector('.about-document__contents a').textContent).toBe('First')
    })

    it('Should say a short document takes a minute to read', async function() {
        await renderDocument({ ...DOCUMENT, intro: <p>A few words.</p>, sections: [ DOCUMENT.sections[1] ] })

        expect(container.querySelector('.about-document__meta').textContent).toContain('About 1 minute to read')
    })

    describe('getSectionLabel()', function() {
        it('Should label sections and articles', function() {
            expect(getSectionLabel('section', 'A')).toBe('Section A')
            expect(getSectionLabel('article', 'IV')).toBe('Article IV')
            expect(getSectionLabel(undefined, undefined)).toBeNull()
        })
    })

    describe('getContentsNumber()', function() {
        it('Should number sections and articles for the contents', function() {
            expect(getContentsNumber('section', 'A')).toBe('A.')
            expect(getContentsNumber('article', 'IV')).toBe('Article IV')
            expect(getContentsNumber(undefined, undefined)).toBe('')
        })
    })

    describe('countWords()', function() {
        it('Should count words, however they are spaced', function() {
            expect(countWords('  one two\n\nthree\tfour  ')).toBe(4)
            expect(countWords('')).toBe(0)
        })
    })
})
