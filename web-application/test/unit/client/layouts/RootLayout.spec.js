/**
 * @jest-environment jsdom
 */
/******************************************************************************
 * RootLayout applies the user's theme: Dark Mode everywhere they've turned
 * it on, except the About pages, and the login, registration and password
 * reset request pages that share their design, which are only designed for
 * the light theme.
 ******************************************************************************/

// The app wide hooks RootLayout runs aren't part of what's tested here.
jest.mock('/lib/hooks/useNativeDeepLinks', () => ({ useNativeDeepLinks: () => null }))
jest.mock('/lib/hooks/useAppState', () => ({ useAppState: () => null }))
jest.mock('/lib/hooks/useVersion', () => ({ useVersion: () => null }))
jest.mock('/lib/hooks/useScrollRestoration', () => ({ useScrollRestoration: () => null }))

import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { configureStore } from '@reduxjs/toolkit'

import RootLayout, { isAboutPath, ignoresDarkMode } from '/layouts/RootLayout'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('RootLayout', function() {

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
     * Render RootLayout on `path` for `currentUser`.
     *
     * @param {string} path The page to render.
     * @param {Object|null} currentUser The logged in user, or null.
     *
     * @returns {Promise<void>}
     */
    const renderAt = async function(path, currentUser) {
        const store = configureStore({
            reducer: {
                authentication: (state = { currentUser: currentUser }) => state
            }
        })

        await act(async () => root.render(
            <Provider store={store}>
                <MemoryRouter initialEntries={[ path ]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                    <Routes>
                        <Route element={ <RootLayout /> }>
                            <Route path="*" element={ <p>Page</p> } />
                        </Route>
                    </Routes>
                </MemoryRouter>
            </Provider>
        ))
    }

    const isDark = () => container.querySelector('#root-layout').classList.contains('dark')

    const darkModeUser = { id: 'a4b9a3a4-6a1c-4b5e-9e0e-0f6f1f6b2c11', settings: { darkMode: true } }
    const lightModeUser = { id: 'b5c0b4b5-7b2d-4c6f-8f1f-1a7a2a7c3d22', settings: { darkMode: false } }

    describe('isAboutPath()', function() {
        it('Should match /about and the pages under it', function() {
            expect(isAboutPath('/about')).toBe(true)
            expect(isAboutPath('/about/')).toBe(true)
            expect(isAboutPath('/about/faq')).toBe(true)
            expect(isAboutPath('/about/news/9-29-2026-protocols-arent-the-answer')).toBe(true)
        })

        it('Should not match other pages, even ones that start with "about"', function() {
            expect(isAboutPath('/')).toBe(false)
            expect(isAboutPath('/friends')).toBe(false)
            expect(isAboutPath('/aboutface')).toBe(false)
            expect(isAboutPath('/aboutface/about')).toBe(false)
        })
    })

    describe('ignoresDarkMode()', function() {
        it('Should match the About pages', function() {
            expect(ignoresDarkMode('/about')).toBe(true)
            expect(ignoresDarkMode('/about/faq')).toBe(true)
        })

        it('Should match the login, registration and password reset request pages, with or without a trailing slash', function() {
            expect(ignoresDarkMode('/login')).toBe(true)
            expect(ignoresDarkMode('/register')).toBe(true)
            expect(ignoresDarkMode('/reset-password-request')).toBe(true)
            expect(ignoresDarkMode('/login/')).toBe(true)
            expect(ignoresDarkMode('/register/')).toBe(true)
        })

        it('Should not match other pages, even the rest of the authentication flows', function() {
            expect(ignoresDarkMode('/')).toBe(false)
            expect(ignoresDarkMode('/friends')).toBe(false)
            expect(ignoresDarkMode('/reset-password')).toBe(false)
            expect(ignoresDarkMode('/email-confirmation')).toBe(false)
            expect(ignoresDarkMode('/login/elsewhere')).toBe(false)
            expect(ignoresDarkMode('/registered')).toBe(false)
        })
    })

    it('Should use Dark Mode outside the About pages for a user who turned it on', async function() {
        await renderAt('/friends', darkModeUser)

        expect(isDark()).toBe(true)
    })

    it('Should not use Dark Mode on the About page for a user who turned it on', async function() {
        await renderAt('/about', darkModeUser)

        expect(isDark()).toBe(false)
    })

    it('Should not use Dark Mode on the pages under About for a user who turned it on', async function() {
        await renderAt('/about/faq', darkModeUser)

        expect(isDark()).toBe(false)
    })

    it('Should not use Dark Mode on the registration or password reset request pages for a user who turned it on', async function() {
        await renderAt('/register', darkModeUser)
        expect(isDark()).toBe(false)

        await renderAt('/reset-password-request', darkModeUser)
        expect(isDark()).toBe(false)
    })

    it('Should not use Dark Mode for a user who has it off', async function() {
        await renderAt('/friends', lightModeUser)

        expect(isDark()).toBe(false)
    })

    it('Should not use Dark Mode for someone who is logged out', async function() {
        await renderAt('/friends', null)

        expect(isDark()).toBe(false)
    })
})
