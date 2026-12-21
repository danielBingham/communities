/**
 * @jest-environment jsdom
 */
/******************************************************************************
 * The About page's list of the people building Communities: everyone on the
 * Team page, in its order, with their small photos.
 ******************************************************************************/

jest.mock('/logger', () => ({
    __esModule: true,
    default: { error: jest.fn(), warn: jest.fn(), info: jest.fn(), debug: jest.fn(), verbose: jest.fn() }
}))

jest.mock('/lib/hooks/News', () => ({
    useNews: () => [ null, null, jest.fn() ],
    useNewsQuery: () => [ { list: [], meta: {} }, null, jest.fn() ]
}))

jest.mock('/assets/communities-marque.svg', () => 'communities-marque.svg', { virtual: true })
jest.mock('/assets/get-it-on-google-play.png', () => 'get-it-on-google-play.png', { virtual: true })
jest.mock('/assets/download-from-app-store.svg', () => 'download-from-app-store.svg', { virtual: true })

import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import { configureStore } from '@reduxjs/toolkit'

import About from '/pages/about/views/About'
import { FOUNDER, ADVISORY_BOARD } from '/pages/about/views/TeamContent'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const HOST = 'https://communities.example/'

describe('About', function() {

    let container = null
    let root = null

    beforeEach(async function() {
        container = document.createElement('div')
        document.body.appendChild(container)
        root = createRoot(container)

        const store = configureStore({
            reducer: {
                authentication: (state = { currentUser: null }) => state,
                system: (state = { host: HOST }) => state
            }
        })

        await act(async () => root.render(
            <Provider store={store}>
                <MemoryRouter initialEntries={[ '/about' ]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                    <About />
                </MemoryRouter>
            </Provider>
        ))
    })

    afterEach(async function() {
        await act(async () => root.unmount())
        container.remove()
    })

    it('Should show everyone on the Team page, in its order, with their role and small photo', function() {
        const people = Array.from(container.querySelectorAll('.about-view__person')).map((person) => [
            person.querySelector('strong').textContent,
            person.querySelector('span span').textContent,
            person.querySelector('img').getAttribute('src')
        ])

        expect(people).toEqual([ FOUNDER, ...ADVISORY_BOARD ].map((person) => [
            person.name, person.role, `${HOST}about/team/${person.id}.jpg`
        ]))
    })
})
