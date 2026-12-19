/**
 * @jest-environment jsdom
 */
/******************************************************************************
 * The welcome page closes with a navy band: sign up, find out how it works,
 * get the app, or log in.
 ******************************************************************************/

jest.mock('/logger', () => ({
    __esModule: true,
    default: { error: jest.fn(), warn: jest.fn(), info: jest.fn(), debug: jest.fn(), verbose: jest.fn() }
}))

// The login request, and the site header, aren't part of what's tested here.
jest.mock('/state/authentication', () => ({ postAuthentication: jest.fn() }))
jest.mock('/components/header/Header', () => ({ __esModule: true, default: () => null }))

// The store badges are images, which Jest can't import.
jest.mock('/assets/get-it-on-google-play.png', () => 'get-it-on-google-play.png', { virtual: true })
jest.mock('/assets/download-from-app-store.svg', () => 'download-from-app-store.svg', { virtual: true })

import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import { configureStore } from '@reduxjs/toolkit'

import WelcomeSplash from '/pages/authentication/WelcomeSplash'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('WelcomeSplash', function() {

    let container = null
    let root = null

    beforeEach(async function() {
        container = document.createElement('div')
        document.body.appendChild(container)
        root = createRoot(container)

        const store = configureStore({
            reducer: {
                authentication: (state = { currentUser: null }) => state,
                system: (state = { host: 'https://communities.social/' }) => state
            }
        })

        await act(async () => root.render(
            <Provider store={store}>
                <MemoryRouter initialEntries={[ '/' ]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                    <WelcomeSplash />
                </MemoryRouter>
            </Provider>
        ))
    })

    afterEach(async function() {
        await act(async () => root.unmount())
        container.remove()
    })

    const closing = () => container.querySelector('.welcome-splash__closing')

    it('Should close with a navy band, named by its heading', async function() {
        expect(closing().tagName).toBe('SECTION')
        expect(closing().classList.contains('about-section--navy')).toBe(true)
        expect(closing().getAttribute('aria-labelledby')).toBe('welcome-splash-closing-heading')

        const heading = container.querySelector('#welcome-splash-closing-heading')
        expect(heading.tagName).toBe('H2')
        expect(heading.textContent).toBe('Social media we govern together')

        // It's the last thing on the page.
        expect(container.querySelector('main').lastElementChild).toBe(closing())
    })

    it('Should offer to sign up, or to find out how it works', async function() {
        const buttons = Array.from(closing().querySelectorAll('.welcome-splash__closing-buttons a'))
            .map((link) => [ link.textContent, link.getAttribute('href') ])
        expect(buttons).toEqual([
            [ 'Sign up', '/register' ],
            [ 'How it works', '/about' ]
        ])
        expect(closing().querySelector('a[href="/about"]').classList.contains('about-button--inverse')).toBe(true)
    })

    it('Should link to the app in each store, with badges named for screen readers', async function() {
        const badges = Array.from(closing().querySelectorAll('.welcome-splash__store-badges a'))
            .map((link) => [ link.getAttribute('href'), link.querySelector('img').getAttribute('alt') ])
        expect(badges).toEqual([
            [ 'https://play.google.com/store/apps/details?id=social.communities', 'Get it on Google Play' ],
            [ 'https://apps.apple.com/app/communities-social/id6751424847', 'Download on the App Store' ]
        ])
    })

    it('Should hold the login form in a raised card, named "Log in to Communities"', async function() {
        const card = closing().querySelector('.welcome-splash__login-card')
        expect(card.classList.contains('about-card--raised')).toBe(true)
        expect(card.querySelector('h3').textContent).toBe('Log in to Communities')
        expect(card.querySelector('h3 + .login-form form')).not.toBeNull()
        expect(container.querySelectorAll('.login-form').length).toBe(1)
    })
})
