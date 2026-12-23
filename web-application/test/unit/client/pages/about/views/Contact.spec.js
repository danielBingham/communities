/**
 * @jest-environment jsdom
 */
/******************************************************************************
 * The Contact page: the feedback group and GitHub in the open, email in
 * private, with a button to copy the address, and how to report a bug.
 ******************************************************************************/

jest.mock('/logger', () => ({
    __esModule: true,
    default: { error: jest.fn(), warn: jest.fn(), info: jest.fn(), debug: jest.fn(), verbose: jest.fn() }
}))

jest.mock('@capacitor/clipboard', () => ({
    Clipboard: { write: jest.fn() }
}))

import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import { configureStore } from '@reduxjs/toolkit'
import { Clipboard } from '@capacitor/clipboard'

import logger from '/logger'

import Contact, { EMAIL, FEEDBACK_GROUP, GITHUB_ISSUES, GITHUB_REPOSITORY } from '/pages/about/views/Contact'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('Contact', function() {

    let container = null
    let root = null

    beforeEach(function() {
        container = document.createElement('div')
        document.body.appendChild(container)
        root = createRoot(container)
        Clipboard.write.mockReset()
        logger.error.mockClear()
    })

    afterEach(async function() {
        await act(async () => root.unmount())
        container.remove()
        jest.useRealTimers()
    })

    /**
     * Render the Contact page.
     *
     * @param {Object|null} currentUser The logged in user, or null.
     *
     * @returns {Promise<void>}
     */
    const renderContact = async function(currentUser) {
        const store = configureStore({
            reducer: {
                authentication: (state = { currentUser: currentUser }) => state
            }
        })
        await act(async () => root.render(
            <Provider store={store}>
                <MemoryRouter initialEntries={[ '/about/contact' ]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                    <Contact />
                </MemoryRouter>
            </Provider>
        ))
    }

    const links = (selector) => Array.from(container.querySelectorAll(selector)).map((link) => link.getAttribute('href'))
    const copyButton = () => container.querySelector('button[aria-label="Copy email address"]')
    const copyStatus = () => container.querySelector('[role="status"]').textContent

    it('Should open with the About menu and the page\'s heading', async function() {
        await renderContact(null)

        expect(container.querySelectorAll('nav[aria-label="About"]').length).toBe(1)
        expect(container.querySelector('h1 .about-heading__title').textContent).toBe('Talk with us')
        expect(container.querySelector('h1 .about-heading__subtitle').textContent).toBe('in the open, or privately')
    })

    it('Should point to the feedback group and GitHub in the open', async function() {
        await renderContact(null)

        const open = '.contact-view__panel--open'
        expect(container.querySelector(`${open} h2`).textContent).toBe('Communities Feedback and Discussion')
        expect(links(`${open} a`)).toContain(FEEDBACK_GROUP)
        expect(links(`${open} a`)).toContain(GITHUB_ISSUES)
        expect(links(`${open} a`)).toContain(GITHUB_REPOSITORY)

        for (const link of container.querySelectorAll('a[href^="https://"]')) {
            expect(link.getAttribute('target')).toBe('_blank')
            expect(link.getAttribute('rel')).toBe('noopener noreferrer')
        }
    })

    it('Should give the email address in private', async function() {
        await renderContact(null)

        const email = container.querySelector('.contact-view__panel--private a.contact-view__email')
        expect(email.getAttribute('href')).toBe(`mailto:${EMAIL}`)
        expect(email.textContent).toBe(EMAIL)
    })

    it('Should tell someone without an account that they need one to see the group', async function() {
        await renderContact(null)

        const note = container.querySelector('.contact-view__account-note')
        expect(note).not.toBeNull()
        expect(links('.contact-view__account-note a')).toEqual([ '/login', '/register' ])
    })

    it('Should not tell a logged in user that they need an account', async function() {
        await renderContact({ id: 'user' })

        expect(container.querySelector('.contact-view__account-note')).toBeNull()
    })

    it('Should copy the email address, say so, then go back to normal', async function() {
        jest.useFakeTimers()
        Clipboard.write.mockResolvedValue(undefined)
        await renderContact(null)

        expect(copyStatus()).toBe('')
        await act(async () => copyButton().click())

        expect(Clipboard.write).toHaveBeenCalledWith({ string: EMAIL })
        expect(copyStatus()).toBe('Email address copied.')
        expect(copyButton().classList.contains('contact-view__copy--copied')).toBe(true)

        await act(async () => jest.advanceTimersByTime(3000))
        expect(copyStatus()).toBe('')
        expect(copyButton().classList.contains('contact-view__copy--none')).toBe(true)
    })

    it('Should say when it couldn\'t copy the email address', async function() {
        Clipboard.write.mockRejectedValue(new Error('No clipboard.'))
        await renderContact(null)

        await act(async () => copyButton().click())

        expect(copyStatus()).toBe('Couldn\'t copy the email address.')
        expect(logger.error).toHaveBeenCalled()
    })

    it('Should give every way to report a bug', async function() {
        await renderContact(null)

        expect(links('.contact-view__bugs a')).toEqual([ FEEDBACK_GROUP, `mailto:${EMAIL}`, GITHUB_ISSUES, GITHUB_REPOSITORY ])
    })
})
