/**
 * @jest-environment jsdom
 */
/******************************************************************************
 * A question on the About pages: its short answer always shows, and its
 * button shows and hides its full answer.
 ******************************************************************************/

import { act } from 'react'
import { createRoot } from 'react-dom/client'

import AboutQuestion from '/components/about/AboutQuestion'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('AboutQuestion', function() {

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

    /**
     * Render a question.
     *
     * @param {boolean} isOpen Whether it's open.
     * @param {function} onToggle Called when its button is clicked.
     *
     * @returns {Promise<void>}
     */
    const renderQuestion = async function(isOpen, onToggle) {
        await act(async () => root.render(
            <AboutQuestion
                id="who-owns-this"
                question="Who owns this?"
                shortAnswer="Our founder, for now."
                isOpen={isOpen}
                onToggle={onToggle}
            >
                <p id="full-answer">The full answer.</p>
            </AboutQuestion>
        ))
    }

    const button = () => container.querySelector('button')
    const answer = () => container.querySelector('#who-owns-this-answer')

    it('Should show the short answer and hide the full answer while closed', async function() {
        await renderQuestion(false, () => {})

        expect(container.querySelector('#who-owns-this')).not.toBeNull()
        expect(container.querySelector('h3 button')).not.toBeNull()
        expect(button().textContent).toContain('Who owns this?')
        expect(container.querySelector('.about-question__short').textContent).toBe('Our founder, for now.')

        expect(button().getAttribute('aria-expanded')).toBe('false')
        expect(button().getAttribute('aria-controls')).toBe('who-owns-this-answer')
        expect(answer().hidden).toBe(true)
        expect(answer().querySelector('#full-answer')).not.toBeNull()
    })

    it('Should show the full answer, and keep the short answer, while open', async function() {
        await renderQuestion(true, () => {})

        expect(button().getAttribute('aria-expanded')).toBe('true')
        expect(answer().hidden).toBe(false)
        expect(container.querySelector('.about-question--open')).not.toBeNull()
        expect(container.querySelector('.about-question__short').textContent).toBe('Our founder, for now.')
    })

    it('Should call onToggle when its button is clicked', async function() {
        const onToggle = jest.fn()
        await renderQuestion(false, onToggle)

        await act(async () => button().click())

        expect(onToggle).toHaveBeenCalledTimes(1)
    })
})
