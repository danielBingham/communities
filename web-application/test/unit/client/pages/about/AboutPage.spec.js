/**
 * @jest-environment jsdom
 */
/******************************************************************************
 * The About section's layout: the full width About pages (About itself, the
 * FAQ, the Team page, the legal pages and the Contact page) put the About
 * menu in their own opening section, so the layout leaves it out there, and
 * puts it above every other About page.
 ******************************************************************************/

import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter, Routes, Route } from 'react-router-dom'

import AboutPage, { isFullWidthPage } from '/pages/about/AboutPage'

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
            <MemoryRouter initialEntries={[ path ]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                <Routes>
                    <Route path="/about" element={ <AboutPage /> }>
                        <Route path="faq" element={ <p id="faq-page">FAQ</p> } />
                        <Route path="team" element={ <p id="team-page">Team</p> } />
                        <Route path="tos" element={ <p id="tos-page">Terms</p> } />
                        <Route path="contact" element={ <p id="contact-page">Contact</p> } />
                        <Route path="news" element={ <p id="news-page">News</p> } />
                        <Route index element={ <p id="about-view">About</p> } />
                    </Route>
                </Routes>
            </MemoryRouter>
        ))
    }

    const menus = () => container.querySelectorAll('nav[aria-label="About"]')

    it('Should leave the menu to the About page itself', async function() {
        await renderAt('/about')

        expect(container.querySelector('#about-view')).not.toBeNull()
        expect(menus().length).toBe(0)
    })

    it('Should leave the menu to the About page itself, with a trailing slash', async function() {
        await renderAt('/about/')

        expect(container.querySelector('#about-view')).not.toBeNull()
        expect(menus().length).toBe(0)
    })

    it('Should leave the menu to the FAQ page itself', async function() {
        await renderAt('/about/faq')

        expect(container.querySelector('#faq-page')).not.toBeNull()
        expect(menus().length).toBe(0)
        expect(container.querySelector('.about-page--full #faq-page')).not.toBeNull()
        expect(container.querySelector('.about-page__body')).toBeNull()
    })

    it('Should leave the menu to the Team page itself', async function() {
        await renderAt('/about/team')

        expect(container.querySelector('#team-page')).not.toBeNull()
        expect(menus().length).toBe(0)
        expect(container.querySelector('.about-page--full #team-page')).not.toBeNull()
        expect(container.querySelector('.about-page__body')).toBeNull()
    })

    it('Should leave the menu to the legal pages themselves', async function() {
        await renderAt('/about/tos')

        expect(container.querySelector('#tos-page')).not.toBeNull()
        expect(menus().length).toBe(0)
        expect(container.querySelector('.about-page--full #tos-page')).not.toBeNull()
    })

    it('Should leave the menu to the Contact page itself', async function() {
        await renderAt('/about/contact')

        expect(container.querySelector('#contact-page')).not.toBeNull()
        expect(menus().length).toBe(0)
        expect(container.querySelector('.about-page--full #contact-page')).not.toBeNull()
    })

    it('Should put the menu above the other About pages', async function() {
        await renderAt('/about/news')

        expect(container.querySelector('#news-page')).not.toBeNull()
        expect(menus().length).toBe(1)
        expect(container.querySelector('.about-page__body #news-page')).not.toBeNull()
    })

    describe('isFullWidthPage()', function() {
        it('Should be true for the About page, the FAQ and the Team page, with or without a trailing slash', function() {
            expect(isFullWidthPage('/about')).toBe(true)
            expect(isFullWidthPage('/about/')).toBe(true)
            expect(isFullWidthPage('/about/faq')).toBe(true)
            expect(isFullWidthPage('/about/faq/')).toBe(true)
            expect(isFullWidthPage('/about/team')).toBe(true)
            expect(isFullWidthPage('/about/team/')).toBe(true)
        })

        it('Should be true for the legal pages', function() {
            expect(isFullWidthPage('/about/tos')).toBe(true)
            expect(isFullWidthPage('/about/privacy')).toBe(true)
            expect(isFullWidthPage('/about/operating-agreement')).toBe(true)
        })

        it('Should be true for the Contact page', function() {
            expect(isFullWidthPage('/about/contact')).toBe(true)
        })

        it('Should be false for the other About pages', function() {
            expect(isFullWidthPage('/about/news')).toBe(false)
            expect(isFullWidthPage('/about/faq/more')).toBe(false)
            expect(isFullWidthPage('/about/news/a-post')).toBe(false)
        })
    })
})
