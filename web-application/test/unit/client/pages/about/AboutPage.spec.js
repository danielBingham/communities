/**
 * @jest-environment jsdom
 */
/******************************************************************************
 * The About section's layout: every About page is full width, and puts the
 * About menu in its own opening section, so the layout adds no menu at the
 * top. It closes every page with the About footer: the menu again, under
 * "Learn more".
 ******************************************************************************/

import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter, Routes, Route } from 'react-router-dom'

import AboutPage from '/pages/about/AboutPage'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('AboutPage', function() {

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
     * Render the About routes on `path`, with a stand in for each page.
     *
     * @param {string} path The page to render.
     *
     * @returns {Promise<void>}
     */
    const renderAt = async function(path) {
        await act(async () => root.render(
            <MemoryRouter key={path} initialEntries={[ path ]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                <Routes>
                    <Route path="/about" element={ <AboutPage /> }>
                        <Route path="news/:url?" element={ <p id="news-page">News</p> } />
                        <Route path="faq" element={ <p id="faq-page">FAQ</p> } />
                        <Route path="contact" element={ <p id="contact-page">Contact</p> } />
                        <Route index element={ <p id="about-view">About</p> } />
                    </Route>
                </Routes>
            </MemoryRouter>
        ))
    }

    const menus = () => container.querySelectorAll('nav[aria-label="About"]')

    it('Should show each About page, full width, without a menu of its own at the top', async function() {
        for (const [ path, id ] of [
            [ '/about', 'about-view' ],
            [ '/about/', 'about-view' ],
            [ '/about/faq', 'faq-page' ],
            [ '/about/contact', 'contact-page' ],
            [ '/about/news', 'news-page' ],
            [ '/about/news/a-post', 'news-page' ]
        ]) {
            await renderAt(path)

            expect(container.querySelector(`#about-page > #${id}`)).not.toBeNull()
            expect(menus().length).toBe(0)
        }
    })

    it('Should close each About page with the About footer, its menu named "Learn more"', async function() {
        for (const [ path, active ] of [
            [ '/about', 'About' ],
            [ '/about/faq', 'FAQ' ],
            [ '/about/contact', 'Contact' ],
            [ '/about/news/a-post', 'News' ]
        ]) {
            await renderAt(path)

            const footer = container.querySelector('#about-page > footer.about-footer')
            expect(container.querySelector('#about-page').lastElementChild).toBe(footer)
            expect(footer.querySelector('nav').getAttribute('aria-label')).toBe('Learn more')
            expect(Array.from(footer.querySelectorAll('.about-menu__link--active')).map((link) => link.textContent)).toEqual([ active ])
        }
    })
})
