/**
 * @jest-environment jsdom
 */
/******************************************************************************
 * The welcome page: an opening with ways in, who it's accountable to, what
 * it's built for, a call to join (sign up, log in, or get the app), and the
 * About menu to close. It has no login form of its own.
 ******************************************************************************/

jest.mock('/logger', () => ({
    __esModule: true,
    default: { error: jest.fn(), warn: jest.fn(), info: jest.fn(), debug: jest.fn(), verbose: jest.fn() }
}))

// The site header isn't part of what's tested here.
jest.mock('/components/header/Header', () => ({ __esModule: true, default: () => null }))

// The store badges are images, which Jest can't import.
jest.mock('/assets/get-it-on-google-play.png', () => 'get-it-on-google-play.png', { virtual: true })
jest.mock('/assets/download-from-app-store.svg', () => 'download-from-app-store.svg', { virtual: true })

import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import { configureStore } from '@reduxjs/toolkit'

import WelcomeSplash, { GOOGLE_PLAY_URL, APP_STORE_URL } from '/pages/authentication/WelcomeSplash'
import { ABOUT_MENU_ITEMS } from '/components/about/AboutMenu/AboutMenu'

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

    /**
     * The text and address of every link in `element`.
     *
     * @param {Element} element
     *
     * @returns {string[][]}
     */
    const links = (element) => Array.from(element.querySelectorAll('a')).map((link) => [ link.textContent, link.getAttribute('href') ])

    const heading = (id) => container.querySelector(`#${id}`)

    it('Should have one h1, then a heading for each section after it, in order', async function() {
        const headings = Array.from(container.querySelectorAll('h1, h2')).map((h) => [ h.tagName, h.textContent ])
        expect(headings).toEqual([
            [ 'H1', 'A social network you can trust' ],
            [ 'H2', 'Accountable to you' ],
            [ 'H2', 'Built for Connection not distraction' ],
            [ 'H2', 'Come join us and help shape it' ]
        ])
    })

    it('Should name each section by its heading', async function() {
        for (const id of [ 'welcome-splash-heading', 'welcome-splash-accountable-heading', 'welcome-splash-features-heading', 'welcome-splash-join-heading' ]) {
            const section = container.querySelector(`section[aria-labelledby="${id}"]`)
            expect(section).not.toBeNull()
            expect(section.contains(heading(id))).toBe(true)
        }
    })

    it('Should open with the case for Communities, and ways to sign up or log in', async function() {
        const hero = container.querySelector('.welcome-splash__hero')
        expect(hero.querySelector('.welcome-splash__lede').textContent.replace(/\s+/g, ' ').trim())
            .toBe('Social media was built to connect us. Then ads, algorithms, and billionaires came between us. We\'re building Communities into a cooperative to keep it in your hands.')
        expect(links(hero)).toEqual([
            [ 'Sign up', '/register' ],
            [ 'Log in', '/login' ]
        ])
    })

    it('Should show the app in the opening, and in the section on what it\'s built for, from the smaller copies in public/about', async function() {
        const phone = container.querySelector('.welcome-splash__hero img')
        expect(phone.getAttribute('src')).toBe('https://communities.social/about/phone-app-image.png')
        expect(phone.getAttribute('alt')).toBe('The Communities app on a phone, showing a friend\'s post.')

        const groups = container.querySelector('.welcome-splash__features img')
        expect(groups.getAttribute('src')).toBe('https://communities.social/about/phone-app-group-image.png')
        expect(groups.getAttribute('alt')).toBe('The Communities app on a phone, showing a list of groups.')
    })

    it('Should show who it\'s accountable to, with the ballot box', async function() {
        const section = container.querySelector('.welcome-splash__accountable')
        const points = Array.from(section.querySelectorAll('.welcome-splash__section-bullet strong')).map((point) => point.textContent)
        expect(points).toEqual([
            'Governed by users and workers',
            'Funded by user donations',
            'No ads and no tracking',
            'No billionaire control'
        ])
        expect(section.querySelector('svg.about-ballot-box')).not.toBeNull()
    })

    it('Should ask them to join on a navy band: sign up, log in, or get the app', async function() {
        const join = container.querySelector('.welcome-splash__join')
        expect(join.tagName).toBe('SECTION')
        expect(join.classList.contains('about-section--navy')).toBe(true)

        expect(links(join.querySelector('.welcome-splash__join-buttons'))).toEqual([
            [ 'Sign up', '/register' ],
            [ 'Log in', '/login' ]
        ])
        expect(join.querySelector('a[href="/login"]').classList.contains('about-button--inverse')).toBe(true)

        const badges = Array.from(join.querySelectorAll('.welcome-splash__store-badges a'))
            .map((link) => [ link.getAttribute('href'), link.querySelector('img').getAttribute('alt') ])
        expect(badges).toEqual([
            [ GOOGLE_PLAY_URL, 'Get it on Google Play' ],
            [ APP_STORE_URL, 'Download on the App Store' ]
        ])
        expect(GOOGLE_PLAY_URL).toBe('https://play.google.com/store/apps/details?id=social.communities')
        expect(APP_STORE_URL).toBe('https://apps.apple.com/app/communities-social/id6751424847')
    })

    it('Should close with the About footer, after <main>, for anyone who wants to learn more', async function() {
        const footer = container.querySelector('footer.about-footer')
        expect(container.querySelector('main').nextElementSibling).toBe(footer)
        expect(footer.querySelector('nav').getAttribute('aria-label')).toBe('Learn more')
        expect(links(footer.querySelector('nav.about-menu'))).toEqual(ABOUT_MENU_ITEMS.map((item) => [ item.text, item.to ]))
    })

    it('Should leave logging in to the login page: there\'s no login form', async function() {
        expect(container.querySelector('.login-form')).toBeNull()
        expect(container.querySelector('input[type="password"]')).toBeNull()
    })
})
