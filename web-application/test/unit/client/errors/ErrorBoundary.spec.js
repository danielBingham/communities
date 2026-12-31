/**
 * @jest-environment jsdom
 */
/******************************************************************************
 * The page that shows when something in the client crashes.  App puts the
 * ErrorBoundary around the router, so nothing on the page can need one: if the
 * page crashes too, there's nothing left to catch it, and it's blank.
 ******************************************************************************/

jest.mock('/logger', () => ({
    __esModule: true,
    default: { critical: jest.fn(), error: jest.fn() }
}))

jest.mock('@sentry/react', () => ({ captureException: jest.fn() }))

jest.mock('/assets/communities-logo.svg', () => 'communities-logo.svg', { virtual: true })
jest.mock('/assets/communities-marque.svg', () => 'communities-marque.svg', { virtual: true })

import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'

import logger from '/logger'
import ErrorBoundary from '/errors/ErrorBoundary'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('ErrorBoundary', function() {

    let container = null
    let root = null
    let environment = null

    beforeEach(function() {
        // It reports the errors it catches to the console, as does React.
        jest.spyOn(console, 'error').mockImplementation(() => {})

        environment = document.createElement('meta')
        environment.name = 'communities-environment'
        environment.content = 'development'
        document.head.appendChild(environment)

        container = document.createElement('div')
        document.body.appendChild(container)
        root = createRoot(container)
    })

    afterEach(async function() {
        await act(async () => root.unmount())
        container.remove()
        environment.remove()
        jest.restoreAllMocks()
    })

    it('Should show its children when nothing has crashed', async function() {
        await act(async () => root.render(
            <ErrorBoundary>
                <MemoryRouter><p>A page</p></MemoryRouter>
            </ErrorBoundary>
        ))

        expect(container.textContent).toBe('A page')
    })

    it('Should show the error page, with a way back to the site, when a page in the router crashes', async function() {
        const error = new Error('Crashed.')
        const CrashingPage = function() {
            throw error
        }

        await act(async () => root.render(
            <ErrorBoundary>
                <MemoryRouter><CrashingPage /></MemoryRouter>
            </ErrorBoundary>
        ))

        expect(container.querySelector('h1').textContent).toBe('You found a Bug!')
        expect(container.querySelector('header a').getAttribute('href')).toBe('/')
        expect(container.querySelector('a.error-boundary__button').getAttribute('href')).toBe('/')
        expect(logger.critical).toHaveBeenCalledWith(error)
    })
})
