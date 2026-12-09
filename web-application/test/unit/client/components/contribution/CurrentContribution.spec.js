/**
 * @jest-environment jsdom
 */
/******************************************************************************
 * The link CurrentContribution gives the apps for changing a contribution's
 * amount on Stripe: Stripe's portal sessions expire if they aren't opened
 * within 5 minutes, so the link goes away after 4, or as soon as it's
 * followed.  And the web's spinner, if the browser restores the page from
 * its back/forward cache.
 ******************************************************************************/

jest.mock('/logger', () => ({
    __esModule: true,
    default: { error: jest.fn(), warn: jest.fn(), info: jest.fn(), debug: jest.fn(), verbose: jest.fn() }
}))

const mockIsNativePlatform = jest.fn(() => true)
jest.mock('/lib/native', () => ({
    isNativePlatform: () => mockIsNativePlatform()
}))

// Requests wait until the test answers them.
const mockRequests = []
jest.mock('/state/lib/makeRequest', () => ({
    makeRequest: (method, endpoint, body, onSuccess) => function() {
        let resolve = null
        const promise = new Promise((r) => { resolve = r })
        mockRequests.push({
            method, endpoint,
            respond: (responseBody) => {
                if ( onSuccess ) {
                    onSuccess(responseBody)
                }
                resolve({ success: true, request: {}, response: { status: 200, body: responseBody }, error: null })
            }
        })
        return [ promise, new AbortController() ]
    }
}))

import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import { configureStore } from '@reduxjs/toolkit'

import CurrentContribution, { PORTAL_LINK_LIFETIME } from '/components/contribution/CurrentContribution'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('CurrentContribution', function() {

    const USER = '5c44ce06-1687-4709-b67e-de76c05acb6a'
    const PORTAL_SESSION = 'https://billing.stripe.com/p/session/test_abc'

    const contribution = {
        id: 'sub_1',
        userId: USER,
        status: 'active',
        amount: 10,
        currency: 'usd',
        nextPaymentDate: '2027-01-03T00:00:00.000Z',
        startedDate: '2026-06-03T00:00:00.000Z',
        canceledDate: null
    }

    let container = null
    let root = null
    let store = null

    beforeEach(function() {
        mockRequests.length = 0
        mockIsNativePlatform.mockReturnValue(true)

        store = configureStore({
            reducer: {
                system: (state = { isActive: true, configuration: { stripe: { portal: 'https://billing.stripe.com/p/login/test_portal' } } }, action) => {
                    return action.type === 'test/setIsActive' ? { ...state, isActive: action.payload } : state
                }
            }
        })

        container = document.createElement('div')
        document.body.appendChild(container)
        root = createRoot(container)
    })

    afterEach(async function() {
        await act(async () => root.unmount())
        container.remove()
        jest.restoreAllMocks()
        jest.useRealTimers()
    })

    // Fake only setTimeout, and leave React's scheduling alone.
    const fakeTimeouts = function() {
        jest.useFakeTimers({ doNotFake: [ 'Date', 'hrtime', 'nextTick', 'performance', 'queueMicrotask',
            'requestAnimationFrame', 'cancelAnimationFrame', 'requestIdleCallback', 'cancelIdleCallback',
            'setImmediate', 'clearImmediate', 'setInterval', 'clearInterval' ] })
    }

    const render = async function() {
        await act(async () => root.render(
            <Provider store={store}>
                <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                    <CurrentContribution contribution={contribution} onCancel={jest.fn()} isCancelling={false} />
                </MemoryRouter>
            </Provider>
        ))
    }

    const button = (label) => Array.from(container.querySelectorAll('button')).find((element) => element.textContent === label)

    // Click "Change Amount" and answer with a portal session.
    const openPortalSession = async function() {
        await act(async () => button('Change Amount').click())

        expect(mockRequests.length).toBe(1)
        expect(mockRequests[0].method).toBe('POST')
        expect(mockRequests[0].endpoint).toBe(`/user/${USER}/contribution/sub_1/portal_sessions`)

        await act(async () => mockRequests[0].respond({ url: PORTAL_SESSION }))
    }

    describe('in the apps', function() {
        it('Should offer a link to the portal session', async function() {
            await render()
            await openPortalSession()

            expect(button('Continue to Stripe')).toBeDefined()
            expect(button('Change Amount')).toBeUndefined()
            expect(container.querySelector('a[target="_blank"]').getAttribute('href')).toBe(PORTAL_SESSION)
        })

        it('Should go back to "Change Amount" before the session expires', async function() {
            fakeTimeouts()
            await render()
            await openPortalSession()

            await act(async () => jest.advanceTimersByTime(PORTAL_LINK_LIFETIME - 1000))
            expect(button('Continue to Stripe')).toBeDefined()

            await act(async () => jest.advanceTimersByTime(1000))
            expect(button('Continue to Stripe')).toBeUndefined()
            expect(button('Change Amount')).toBeDefined()
            expect(container.querySelector('a[target="_blank"]')).toBe(null)

            expect(PORTAL_LINK_LIFETIME).toBeLessThan(5 * 60 * 1000)
        })

        it('Should go back to "Change Amount" when the app returns after the link would have expired', async function() {
            fakeTimeouts()
            await render()
            await openPortalSession()

            // In the background, the timer doesn't run, but time passes.
            const now = Date.now()
            await act(async () => store.dispatch({ type: 'test/setIsActive', payload: false }))
            jest.spyOn(Date, 'now').mockReturnValue(now + PORTAL_LINK_LIFETIME + 60 * 1000)
            await act(async () => store.dispatch({ type: 'test/setIsActive', payload: true }))

            expect(button('Continue to Stripe')).toBeUndefined()
            expect(button('Change Amount')).toBeDefined()
        })

        it('Should keep the link when the app returns before it would have expired', async function() {
            await render()
            await openPortalSession()

            await act(async () => store.dispatch({ type: 'test/setIsActive', payload: false }))
            await act(async () => store.dispatch({ type: 'test/setIsActive', payload: true }))

            expect(button('Continue to Stripe')).toBeDefined()
        })

        it('Should open the link, then go back to "Change Amount", when it is followed', async function() {
            const opened = []
            jest.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function() {
                opened.push(this.getAttribute('href'))
            })

            await render()
            await openPortalSession()

            await act(async () => button('Continue to Stripe').click())

            expect(opened).toEqual([ PORTAL_SESSION ])
            expect(button('Continue to Stripe')).toBeUndefined()
            expect(button('Change Amount')).toBeDefined()
            expect(container.querySelector('a[target="_blank"]')).toBe(null)
        })

        it('Should ask for a new session after the link is gone', async function() {
            jest.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined)

            await render()
            await openPortalSession()
            await act(async () => button('Continue to Stripe').click())

            await act(async () => button('Change Amount').click())
            expect(mockRequests.length).toBe(2)
        })
    })

    describe('on the web', function() {
        it("Should start over if the browser restores the page while it's waiting for Stripe", async function() {
            mockIsNativePlatform.mockReturnValue(false)
            // jsdom can't navigate, and reports it as an error.
            jest.spyOn(console, 'error').mockImplementation(() => undefined)

            await render()
            await openPortalSession()

            // Still showing the spinner, waiting to leave for Stripe.
            expect(button('Change Amount')).toBeUndefined()
            expect(button('Continue to Stripe')).toBeUndefined()

            const event = new Event('pageshow')
            Object.defineProperty(event, 'persisted', { value: true })
            await act(async () => window.dispatchEvent(event))

            expect(button('Change Amount')).toBeDefined()
            expect(button('Change Amount').disabled).toBe(false)
        })
    })
})
