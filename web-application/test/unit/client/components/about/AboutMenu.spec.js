/**
 * @jest-environment jsdom
 */
/******************************************************************************
 * The About section's own menu: a link to each of its pages, with only the
 * page you're on highlighted.  About itself is only highlighted on /about,
 * not on every page under it.
 ******************************************************************************/

import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'

import AboutMenu from '/components/about/AboutMenu'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('AboutMenu', function() {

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
     * Render the menu as it would be on `path`.
     *
     * @param {string} path The page the menu is on.
     *
     * @returns {Promise<void>}
     */
    const renderAt = async function(path) {
        await act(async () => root.render(
            <MemoryRouter initialEntries={[ path ]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                <AboutMenu />
            </MemoryRouter>
        ))
    }

    const links = () => Array.from(container.querySelectorAll('nav[aria-label="About"] a'))
    const activeLinks = () => links().filter((link) => link.classList.contains('about-menu__link--active'))

    it('Should link to each of the About pages, in order', async function() {
        await renderAt('/about')

        expect(links().map((link) => link.textContent)).toEqual(
            [ 'About', 'News', 'FAQ', 'Team', 'Terms', 'Privacy', 'Operating Agreement', 'Contact' ]
        )
        expect(links().map((link) => link.getAttribute('href'))).toEqual([
            '/about', '/about/news', '/about/faq', '/about/team',
            '/about/tos', '/about/privacy', '/about/operating-agreement', '/about/contact'
        ])
    })

    it('Should highlight only About on /about', async function() {
        await renderAt('/about')

        expect(activeLinks().map((link) => link.textContent)).toEqual([ 'About' ])
        expect(activeLinks()[0].getAttribute('aria-current')).toBe('page')
    })

    it('Should highlight only the page you are on, not About, on a page under /about', async function() {
        await renderAt('/about/operating-agreement')

        expect(activeLinks().map((link) => link.textContent)).toEqual([ 'Operating Agreement' ])
    })

    it('Should highlight News on a news post', async function() {
        await renderAt('/about/news/9-29-2026-protocols-arent-the-answer')

        expect(activeLinks().map((link) => link.textContent)).toEqual([ 'News' ])
    })

    it('Should be named "About" for screen readers, unless it\'s given a name of its own', async function() {
        await renderAt('/about')
        expect(container.querySelector('nav').getAttribute('aria-label')).toBe('About')

        await act(async () => root.render(
            <MemoryRouter initialEntries={[ '/about' ]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                <AboutMenu label="Learn more" />
            </MemoryRouter>
        ))
        expect(container.querySelector('nav').getAttribute('aria-label')).toBe('Learn more')
    })
})
