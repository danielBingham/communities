/**
 * @jest-environment jsdom
 */
/******************************************************************************
 * The pages for logging in, signing up and asking to reset a password: each
 * is an AboutFormPage, its heading in the band and its form in the card, and
 * the forms have no headings of their own.  The apps' welcome screen names
 * its login form itself.
 ******************************************************************************/

jest.mock('/logger', () => ({
    __esModule: true,
    default: { error: jest.fn(), warn: jest.fn(), info: jest.fn(), debug: jest.fn(), verbose: jest.fn() }
}))

// The requests the forms make aren't part of what's tested here.
jest.mock('/state/authentication', () => ({ postAuthentication: jest.fn() }))
jest.mock('/state/User', () => ({ postUsers: jest.fn() }))
jest.mock('/state/tokens', () => ({ createToken: jest.fn() }))

// The logo's an svg, which Jest can't import.
jest.mock('/components/header/CommunitiesLogo', () => ({ __esModule: true, default: () => null }))

import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { configureStore } from '@reduxjs/toolkit'

import LoginPage from '/pages/authentication/LoginPage'
import RegistrationPage from '/pages/authentication/RegistrationPage'
import ResetPasswordRequestPage from '/pages/authentication/ResetPasswordRequestPage'
import MobileWelcomeSplash from '/pages/authentication/MobileWelcomeSplash'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('Authentication pages', function() {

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
     * Render `element` at `path`, with a home page at `/` to be sent to.
     *
     * @param {string} path The page's path.
     * @param {JSX.Element} element The page.
     * @param {Object|null} [currentUser] The logged in user, or null.
     *
     * @returns {Promise<void>}
     */
    const renderAt = async function(path, element, currentUser) {
        const store = configureStore({
            reducer: {
                authentication: (state = { currentUser: currentUser ? currentUser : null, pendingUserId: null }) => state
            }
        })

        await act(async () => root.render(
            <Provider store={store}>
                <MemoryRouter initialEntries={[ path ]}>
                    <Routes>
                        <Route path="/" element={ <p id="home">Home</p> } />
                        <Route path="/account/security/change-password" element={ <p id="change-password">Change Password</p> } />
                        <Route path={path} element={ element } />
                    </Routes>
                </MemoryRouter>
            </Provider>
        ))
    }

    const heading = () => container.querySelector('h1').textContent
    const card = () => container.querySelector('.about-form-page__card')

    describe('LoginPage', function() {
        it('Should open with "Log in to Communities", with the login form in the card under it', async function() {
            await renderAt('/login', <LoginPage />)

            expect(container.querySelectorAll('h1').length).toBe(1)
            expect(heading()).toBe('Log in to Communities')
            expect(card().querySelector('.login-form form')).not.toBeNull()
            expect(card().querySelector('input[name="email"]')).not.toBeNull()
            expect(card().querySelector('input[name="password"]')).not.toBeNull()
        })

        it('Should show the login form without a heading of its own', async function() {
            await renderAt('/login', <LoginPage />)

            expect(container.querySelector('.login-form').querySelectorAll('h1, h2, h3, h4, h5, h6').length).toBe(0)
        })

        it('Should link to the password reset and registration pages from the form', async function() {
            await renderAt('/login', <LoginPage />)

            const links = Array.from(card().querySelectorAll('.inner-wrapper a')).map((link) => [ link.textContent, link.getAttribute('href') ])
            expect(links).toEqual([
                [ 'Forgot password?', '/reset-password-request' ],
                [ 'Sign Up', '/register' ]
            ])
        })

        it('Should send someone who\'s already logged in to the home page', async function() {
            await renderAt('/login', <LoginPage />, { id: 'a4b9a3a4-6a1c-4b5e-9e0e-0f6f1f6b2c11' })

            expect(container.querySelector('#home')).not.toBeNull()
            expect(container.querySelector('.about-form-page')).toBeNull()
        })
    })

    describe('RegistrationPage', function() {
        it('Should open with "Sign up for Communities", with the registration form in a wide card under it', async function() {
            await renderAt('/register', <RegistrationPage />)

            expect(container.querySelectorAll('h1').length).toBe(1)
            expect(heading()).toBe('Sign up for Communities')
            expect(container.querySelector('#registration-page').classList.contains('about-form-page--wide')).toBe(true)
            expect(card().querySelector('.registration-form form')).not.toBeNull()
            expect(card().querySelector('input[type="submit"]').value).toBe('Sign Up')
        })

        it('Should leave the welcome to the heading, rather than repeat it over the form', async function() {
            await renderAt('/register', <RegistrationPage />)

            expect(container.textContent).not.toContain('please complete your registration')
            expect(container.querySelector('.registration-form .instructions')).toBeNull()
        })
    })

    describe('ResetPasswordRequestPage', function() {
        it('Should open with "Reset your password", with the request form in the card under it', async function() {
            await renderAt('/reset-password-request', <ResetPasswordRequestPage />)

            expect(container.querySelectorAll('h1').length).toBe(1)
            expect(heading()).toBe('Reset your password')
            expect(card().querySelector('form input[name="email"]')).not.toBeNull()
            expect(card().querySelector('input[type="submit"]').value).toBe('Request Password Reset Link')
        })

        it('Should keep the page\'s id, which the end to end tests read it by', async function() {
            await renderAt('/reset-password-request', <ResetPasswordRequestPage />)

            expect(container.querySelector('#reset-password-request').classList.contains('about-form-page')).toBe(true)
        })

        it('Should send someone who\'s already logged in to where they can change their password', async function() {
            await renderAt('/reset-password-request', <ResetPasswordRequestPage />, { id: 'a4b9a3a4-6a1c-4b5e-9e0e-0f6f1f6b2c11' })

            expect(container.querySelector('#change-password')).not.toBeNull()
        })
    })

    describe('MobileWelcomeSplash', function() {
        it('Should name the login form with "Log in to Communities", outside the form', async function() {
            await renderAt('/friends', <MobileWelcomeSplash />)

            const login = container.querySelector('.mobile-welcome-splash__login')
            expect(login.querySelector('h1').textContent).toBe('Log in to Communities')
            expect(login.querySelector('h1 + .login-form form')).not.toBeNull()
            expect(login.querySelector('.login-form h1')).toBeNull()
        })
    })
})
