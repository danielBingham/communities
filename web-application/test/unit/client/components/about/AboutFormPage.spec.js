/**
 * @jest-environment jsdom
 */
/******************************************************************************
 * A page that's a form, in the About pages' style: a band with the page's
 * heading, and the form in a raised card under it.
 ******************************************************************************/

import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'

import AboutFormPage from '/components/about/AboutFormPage'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('AboutFormPage', function() {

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
     * Render an AboutFormPage holding a stand in for a form.
     *
     * @param {Object} props The page's props.
     *
     * @returns {Promise<void>}
     */
    const renderPage = async function(props) {
        await act(async () => root.render(
            <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                <AboutFormPage {...props}>
                    <form className="test-form"><input name="email" /></form>
                </AboutFormPage>
            </MemoryRouter>
        ))
    }

    it('Should open with the page\'s heading, as its only h1', async function() {
        await renderPage({ id: 'test-page', title: 'Log in', subtitle: 'to Communities' })

        const headings = container.querySelectorAll('h1')
        expect(headings.length).toBe(1)
        expect(headings[0].querySelector('.about-heading__title').textContent).toBe('Log in')
        expect(headings[0].querySelector('.about-heading__subtitle').textContent).toBe('to Communities')
        expect(container.querySelector('.about-form-page__masthead h1')).toBe(headings[0])
    })

    it('Should hold the form in a raised card, after the heading', async function() {
        await renderPage({ id: 'test-page', title: 'Log in', subtitle: 'to Communities' })

        const card = container.querySelector('.about-form-page__card')
        expect(card.classList.contains('about-card')).toBe(true)
        expect(card.classList.contains('about-card--raised')).toBe(true)
        expect(card.querySelector('form.test-form')).not.toBeNull()
        expect(container.querySelector('.about-form-page__masthead form')).toBeNull()
    })

    it('Should give the page its id', async function() {
        await renderPage({ id: 'test-page', title: 'Log in' })

        expect(container.querySelector('#test-page').classList.contains('about-form-page')).toBe(true)
    })

    it('Should be narrow, unless it\'s asked to be wide', async function() {
        await renderPage({ id: 'test-page', title: 'Log in' })
        expect(container.querySelector('.about-form-page').classList.contains('about-form-page--narrow')).toBe(true)

        await renderPage({ id: 'test-page', title: 'Sign up', width: 'wide' })
        expect(container.querySelector('.about-form-page').classList.contains('about-form-page--wide')).toBe(true)
        expect(container.querySelector('.about-form-page').classList.contains('about-form-page--narrow')).toBe(false)
    })

    it('Should leave out the subtitle when there isn\'t one', async function() {
        await renderPage({ id: 'test-page', title: 'Log in' })

        expect(container.querySelector('h1').textContent).toBe('Log in')
        expect(container.querySelector('.about-heading__subtitle')).toBeNull()
    })
})
