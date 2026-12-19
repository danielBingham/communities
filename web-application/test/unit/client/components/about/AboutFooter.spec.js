/**
 * @jest-environment jsdom
 */
/******************************************************************************
 * The About footer: the About menu, after "Learn more", named so screen
 * readers can tell it from the menu at the top of an About page.
 ******************************************************************************/

import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'

import AboutFooter from '/components/about/AboutFooter'
import { ABOUT_MENU_ITEMS } from '/components/about/AboutMenu/AboutMenu'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('AboutFooter', function() {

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
     * Render the footer as it would be on `path`.
     *
     * @param {string} path The page the footer is on.
     * @param {Object} [props] The footer's props.
     *
     * @returns {Promise<void>}
     */
    const renderAt = async function(path, props) {
        await act(async () => root.render(
            <MemoryRouter key={path} initialEntries={[ path ]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                <AboutFooter {...props} />
            </MemoryRouter>
        ))
    }

    it('Should be a footer, with "Learn more" before the About menu', async function() {
        await renderAt('/')

        const footer = container.querySelector('footer.about-footer')
        expect(footer.firstElementChild.textContent).toBe('Learn more')
        expect(footer.lastElementChild.tagName).toBe('NAV')
    })

    it('Should name its menu "Learn more", and hide the label it shows from screen readers, so it isn\'t read twice', async function() {
        await renderAt('/')

        expect(container.querySelector('nav').getAttribute('aria-label')).toBe('Learn more')
        expect(container.querySelector('.about-footer__label').getAttribute('aria-hidden')).toBe('true')
    })

    it('Should link to each of the About pages, in order', async function() {
        await renderAt('/')

        const links = Array.from(container.querySelectorAll('nav a')).map((link) => [ link.textContent, link.getAttribute('href') ])
        expect(links).toEqual(ABOUT_MENU_ITEMS.map((item) => [ item.text, item.to ]))
    })

    it('Should highlight the page it\'s on, and none on the welcome page', async function() {
        const active = () => Array.from(container.querySelectorAll('.about-menu__link--active')).map((link) => link.textContent)

        await renderAt('/')
        expect(active()).toEqual([])

        await renderAt('/about/team')
        expect(active()).toEqual([ 'Team' ])
    })

    it('Should add the classes it\'s given', async function() {
        await renderAt('/', { className: 'test-footer' })

        expect(container.querySelector('footer').classList.contains('test-footer')).toBe(true)
    })
})
