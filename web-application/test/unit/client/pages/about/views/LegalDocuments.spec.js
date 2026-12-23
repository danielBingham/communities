/**
 * @jest-environment jsdom
 */
/******************************************************************************
 * The legal documents: the Terms of Service, the Privacy Statement and the
 * Operating Agreement, each split into sections, and the Terms as the notice
 * that asks users to accept them shows them.
 ******************************************************************************/

import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { renderToStaticMarkup } from 'react-dom/server'

import TermsOfService from '/components/about/TermsOfService'
import { TERMS_OF_SERVICE } from '/components/about/TermsOfService/TermsOfServiceContent'
import { PRIVACY_STATEMENT } from '/pages/about/views/PrivacyContent'
import { OPERATING_AGREEMENT } from '/pages/about/views/OperatingAgreementContent'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const DOCUMENTS = [ TERMS_OF_SERVICE, PRIVACY_STATEMENT, OPERATING_AGREEMENT ]

describe('The legal documents', function() {

    it('Should give every document a title, a formal title, a date and sections with unique ids', function() {
        for (const doc of DOCUMENTS) {
            expect(doc.title.trim()).not.toBe('')
            expect(doc.documentTitle.trim()).not.toBe('')
            expect(doc.effective).toMatch(/^[A-Z][a-z]+ \d{1,2}, \d{4}$/)

            const ids = doc.sections.map((section) => section.id)
            expect(new Set(ids).size).toBe(ids.length)
            for (const section of doc.sections) {
                expect(section.id).toMatch(/^[a-z0-9-]+$/)
                expect(section.title.trim()).not.toBe('')
                expect(section.body).toBeDefined()
            }
        }
    })

    it('Should letter the Terms\' sections A to P, with a short version for each but the last', function() {
        expect(TERMS_OF_SERVICE.numbering).toBe('section')
        expect(TERMS_OF_SERVICE.sections.map((section) => section.number).join('')).toBe('ABCDEFGHIJKLMNOP')
        expect(TERMS_OF_SERVICE.sections.filter((section) => section.short).length).toBe(15)
        expect(TERMS_OF_SERVICE.sections[15].short).toBeUndefined()
    })

    it('Should number the Operating Agreement\'s articles I to IX, each with a short version', function() {
        expect(OPERATING_AGREEMENT.numbering).toBe('article')
        expect(OPERATING_AGREEMENT.sections.map((section) => section.number))
            .toEqual([ 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX' ])
        expect(OPERATING_AGREEMENT.sections.every((section) => section.short)).toBe(true)
    })

    it('Should give the Operating Agreement the effective date its preamble states', function() {
        const preamble = renderToStaticMarkup(OPERATING_AGREEMENT.intro)
        expect(preamble).toContain(`made effective as of ${OPERATING_AGREEMENT.effective}`)
    })

    it('Should leave the Privacy Statement\'s sections unnumbered', function() {
        expect(PRIVACY_STATEMENT.numbering).toBeUndefined()
        expect(PRIVACY_STATEMENT.sections.every((section) => section.number === undefined)).toBe(true)
    })
})

describe('TermsOfService', function() {

    let container = null
    let root = null

    beforeEach(async function() {
        container = document.createElement('div')
        document.body.appendChild(container)
        root = createRoot(container)
        await act(async () => root.render(<TermsOfService />))
    })

    afterEach(async function() {
        await act(async () => root.unmount())
        container.remove()
    })

    it('Should set the Terms plainly, for the notice', function() {
        const article = container.querySelector('article.tos')
        expect(article.querySelector('h1').textContent).toBe('Communities Terms of Service')
        expect(article.querySelector('h1 + p').textContent).toBe('Effective Date: July 21, 2025')

        const headings = Array.from(article.querySelectorAll('h2')).map((heading) => heading.textContent)
        expect(headings.length).toBe(16)
        expect(headings[0]).toBe('A. Definitions')
        expect(headings[9]).toBe('J. Cancellation and Termination')

        const shorts = Array.from(article.querySelectorAll('p')).filter((p) => p.querySelector('strong')?.textContent === 'Short version:')
        expect(shorts.length).toBe(15)
        expect(shorts[0].querySelector('em').textContent).toBe('We use basic terms throughout these Terms and they have specific meanings.')
    })

    it('Should keep the anchors other pages may link to', function() {
        expect(container.querySelector('#llc')).not.toBeNull()
        expect(container.querySelector('#d-acceptable-use_2-content-restrictions')).not.toBeNull()
    })
})
