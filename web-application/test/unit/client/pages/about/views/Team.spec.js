/**
 * @jest-environment jsdom
 */
/******************************************************************************
 * The Team page: the founder, then the Advisory Board, each linkable by
 * their id, with their photos from public/ on the site's host, then a call
 * to join the board.
 ******************************************************************************/

jest.mock('/logger', () => ({
    __esModule: true,
    default: { error: jest.fn(), warn: jest.fn(), info: jest.fn(), debug: jest.fn(), verbose: jest.fn() }
}))

import fs from 'fs'
import path from 'path'

import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import { configureStore } from '@reduxjs/toolkit'

import Team from '/pages/about/views/Team'
import { FOUNDER, ADVISORY_BOARD } from '/pages/about/views/TeamContent'

// react-markdown only ships as an ES module, which Jest doesn't transform.
// The bios' Markdown is rendered as plain text.
jest.mock('react-markdown', () => function ReactMarkdown({ children }) {
    return <div className="markdown">{ children }</div>
})

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const HOST = 'https://communities.example/'
const PEOPLE = [ FOUNDER, ...ADVISORY_BOARD ]

describe('Team', function() {

    let container = null
    let root = null

    beforeEach(async function() {
        container = document.createElement('div')
        document.body.appendChild(container)
        root = createRoot(container)

        const store = configureStore({
            reducer: {
                system: (state = { host: HOST }) => state
            }
        })

        await act(async () => root.render(
            <Provider store={store}>
                <MemoryRouter initialEntries={[ '/about/team' ]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                    <Team />
                </MemoryRouter>
            </Provider>
        ))
    })

    afterEach(async function() {
        await act(async () => root.unmount())
        container.remove()
    })

    it('Should open with the About menu and the page\'s heading', function() {
        expect(container.querySelectorAll('nav[aria-label="About"]').length).toBe(1)
        expect(container.querySelector('h1 .about-heading__title').textContent).toBe('The people')
        expect(container.querySelector('h1 .about-heading__subtitle').textContent).toBe('building it')
    })

    it('Should show the founder first, with their role', function() {
        const profiles = Array.from(container.querySelectorAll('.about-profile'))
        expect(profiles[0].id).toBe('daniel-bingham')
        expect(profiles[0].classList.contains('about-profile--feature')).toBe(true)
        expect(profiles[0].querySelector('h2').textContent).toBe('Daniel Bingham')
        expect(profiles[0].querySelector('.about-profile__role').textContent).toBe('Founder, Lead Developer')
    })

    it('Should show the Advisory Board, in order, under its heading', function() {
        const board = container.querySelector('#advisory-board')
        expect(board.querySelector('h2 .about-heading__title').textContent).toBe('Advisory Board')

        const ids = Array.from(board.querySelectorAll('.about-profile')).map((element) => element.id)
        expect(ids).toEqual([ 'nathalie-marechal', 'nate-johnson', 'hollie-hirst', 'liz-stolz-elias', 'barry-herbers' ])
        for (const profile of board.querySelectorAll('.about-profile')) {
            expect(profile.classList.contains('about-profile--standard')).toBe(true)
            expect(profile.querySelector('h3')).not.toBeNull()
        }
    })

    it('Should show each person\'s bio', function() {
        for (const person of PEOPLE) {
            const bio = container.querySelector(`#${person.id} .about-profile__bio`)
            expect(bio.textContent.trim()).toBe(person.bio.trim())
        }
    })

    it('Should load each person\'s photo from the host', function() {
        for (const person of PEOPLE) {
            const photo = container.querySelector(`#${person.id} img`)
            expect(photo.getAttribute('src')).toBe(new URL(person.photo, HOST).href)
        }
    })

    it('Should ask people to join the board, by email', function() {
        const join = container.querySelector('#join-the-advisory-board')
        expect(join.querySelector('h2').textContent).toBe('Join our Advisory Board')
        expect(join.querySelectorAll('li').length).toBe(4)
        expect(join.querySelector('a[href="mailto:contact@communities.social"]')).not.toBeNull()
    })

    describe('TeamContent', function() {
        it('Should give every person a unique id, a name, a bio, and photos that exist', function() {
            const ids = PEOPLE.map((person) => person.id)
            expect(new Set(ids).size).toBe(ids.length)

            for (const person of PEOPLE) {
                expect(person.id).toMatch(/^[a-z0-9-]+$/)
                expect(person.name.trim()).not.toBe('')
                expect(person.bio.trim()).not.toBe('')

                // The Team page's photo, and the About page and News' small one.
                for (const photo of [ person.photo, `/about/team/${person.id}.jpg` ]) {
                    expect(photo).toMatch(/^\/about\/team\//)
                    expect(fs.existsSync(path.join(__dirname, '../../../../../../public', photo))).toBe(true)
                }
            }
        })
    })
})
