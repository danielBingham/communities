/**
 * @jest-environment jsdom
 */
/******************************************************************************
 * The hooks that listen to the native App plugin, together, as RootLayout runs
 * them: links open their page however often the app has been to the background
 * and back, and neither hook removes the other's listener.
 ******************************************************************************/

jest.mock('/logger', () => ({
    __esModule: true,
    default: { error: jest.fn(), warn: jest.fn(), info: jest.fn(), debug: jest.fn(), verbose: jest.fn() }
}))

const mockNavigate = jest.fn()
jest.mock('react-router-dom', () => ({ useNavigate: () => mockNavigate }))

jest.mock('@capacitor/core', () => ({
    Capacitor: { getPlatform: jest.fn(), isNativePlatform: () => true }
}))
jest.mock('@capacitor/app', () => ({
    App: { addListener: jest.fn(), removeAllListeners: jest.fn() }
}))
jest.mock('@capacitor/text-zoom', () => ({ TextZoom: {} }))

jest.mock('/lib/hooks/useRequest', () => ({ useRequest: () => [ null, jest.fn() ] }))
jest.mock('/state/authentication', () => ({ getAuthentication: () => ({ type: 'getAuthentication' }) }))
jest.mock('/state/notifications', () => ({
    getNotifications: () => ({ type: 'getNotifications' }),
    clearDeliveredNotifications: () => ({ type: 'clearDeliveredNotifications' })
}))
jest.mock('/state/system', () => ({
    setIsActive: (isActive) => ({ type: 'setIsActive', payload: isActive }),
    setTextZoom: () => ({ type: 'setTextZoom' })
}))

import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'

import { Capacitor } from '@capacitor/core'
import { App } from '@capacitor/app'

import { useAppState } from '/lib/hooks/useAppState'
import { useNativeDeepLinks } from '/lib/hooks/useNativeDeepLinks'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

/**
 * Runs the hooks in the order RootLayout does.
 */
const Layout = function() {
    useNativeDeepLinks()
    useAppState()
    return null
}

describe('The native App plugin\'s listeners', function() {

    let root = null
    let store = null

    // The listeners the native side has, by event.
    let listeners = null

    /**
     * Send an event from the native side.
     *
     * @param {string} name The event's name.
     * @param {Object} event The event.
     *
     * @returns {Promise<void>}
     */
    const send = async function(name, event) {
        await act(async () => listeners.filter((listener) => listener.name === name).forEach((listener) => listener.callback(event)))
    }

    /**
     * Send the app to the background and bring it back, which loads the current
     * user again.
     *
     * @returns {Promise<void>}
     */
    const leaveAndReturn = async function() {
        await send('appStateChange', { isActive: false })
        await send('appStateChange', { isActive: true })
        await act(async () => store.dispatch({ type: 'setCurrentUser', payload: { id: 'user-1' } }))
    }

    beforeEach(async function() {
        listeners = []
        mockNavigate.mockReset()
        Capacitor.getPlatform.mockReturnValue('ios')
        App.addListener.mockReset().mockImplementation(async (name, callback) => {
            const listener = { name: name, callback: callback }
            listeners.push(listener)
            return { remove: async () => { listeners = listeners.filter((other) => other !== listener) } }
        })
        App.removeAllListeners.mockReset().mockImplementation(async () => { listeners = [] })

        store = configureStore({
            reducer: {
                system: (state = { host: 'https://communities.social', appBuild: 0 }) => state,
                authentication: (state = { currentUser: { id: 'user-1' } }, action) =>
                    action.type === 'setCurrentUser' ? { currentUser: action.payload } : state
            }
        })
        root = createRoot(document.createElement('div'))
        await act(async () => root.render(<Provider store={store}><Layout /></Provider>))
    })

    afterEach(async function() {
        await act(async () => root.unmount())
    })

    it('Should open the page for a link, with its query and hash', async function() {
        await send('appUrlOpen', { url: 'https://communities.social/news/1?a=1#comment-2' })

        expect(mockNavigate.mock.calls).toEqual([ [ '/news/1?a=1#comment-2' ] ])
    })

    it('Should still open links after the app has been to the background and back', async function() {
        await leaveAndReturn()
        await leaveAndReturn()
        await send('appUrlOpen', { url: 'https://communities.social/groups' })

        expect(mockNavigate.mock.calls).toEqual([ [ '/groups' ] ])
    })

    it('Should keep one listener for each event', async function() {
        await leaveAndReturn()
        await leaveAndReturn()

        expect(listeners.map((listener) => listener.name).sort()).toEqual([ 'appStateChange', 'appUrlOpen' ])
    })

    it('Should remove its listeners when the layout goes away', async function() {
        await act(async () => root.render(null))

        expect(listeners).toEqual([])
    })

    it.each([
        'https://communities.social/_capacitor_test',
        'https://communities.social//example.com/a/page'
    ])('Should ignore %s, which is not a page', async function(url) {
        await send('appUrlOpen', { url: url })

        expect(mockNavigate).not.toHaveBeenCalled()
    })

    it('Should not listen on the web', async function() {
        await act(async () => root.render(null))
        App.addListener.mockClear()
        Capacitor.getPlatform.mockReturnValue('web')
        await act(async () => root.render(<Provider store={store}><Layout /></Provider>))

        expect(App.addListener).not.toHaveBeenCalled()
    })
})
