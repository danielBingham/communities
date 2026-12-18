/**
 * @jest-environment jsdom
 */
/******************************************************************************
 * The About section's layout: the About page itself puts the About menu in
 * its own opening section, so the layout leaves it out there, and puts it
 * above every other About page.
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
            <MemoryRouter initialEntries={[ path ]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                <Routes>
                    <Route path="/about" element={ <AboutPage /> }>
                        <Route path="faq" element={ <p id="faq-page">FAQ</p> } />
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

    it('Should put the menu above the other About pages', async function() {
        await renderAt('/about/faq')

        expect(container.querySelector('#faq-page')).not.toBeNull()
        expect(menus().length).toBe(1)
        expect(container.querySelector('.about-page__body #faq-page')).not.toBeNull()
    })
})
