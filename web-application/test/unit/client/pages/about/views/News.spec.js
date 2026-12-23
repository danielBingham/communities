/**
 * @jest-environment jsdom
 */
/******************************************************************************
 * The News page: a page of posts with a pager, or one post on its own page.
 ******************************************************************************/

jest.mock('/logger', () => ({
    __esModule: true,
    default: { error: jest.fn(), warn: jest.fn(), info: jest.fn(), debug: jest.fn(), verbose: jest.fn() }
}))

const mockQuery = { current: undefined, request: null }
jest.mock('/lib/hooks/News', () => ({
    useNewsQuery: () => [ mockQuery.current, mockQuery.request, jest.fn() ]
}))

// Each post stands in as its slug and how it was asked to show.
jest.mock('/components/about/NewsPost', () => function NewsPost({ slug, variant, authorPhotos, showEditButton }) {
    return (
        <article className="stand-in" data-slug={slug} data-variant={variant} data-edit={String(showEditButton === true)}>
            { authorPhotos['Daniel Bingham'] }
        </article>
    )
})

import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { configureStore } from '@reduxjs/toolkit'

import News, { AUTHOR_PHOTOS } from '/pages/about/views/News'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('News', function() {

    let container = null
    let root = null

    beforeEach(function() {
        container = document.createElement('div')
        document.body.appendChild(container)
        root = createRoot(container)
        mockQuery.current = undefined
        mockQuery.request = null
    })

    afterEach(async function() {
        await act(async () => root.unmount())
        container.remove()
    })

    const renderAt = async function(path) {
        const store = configureStore({ reducer: { authentication: (state = { currentUser: null }) => state } })
        await act(async () => root.render(
            <Provider store={store}>
                <MemoryRouter initialEntries={[ path ]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                    <Routes>
                        <Route path="/about/news/:url?" element={ <News /> } />
                    </Routes>
                </MemoryRouter>
            </Provider>
        ))
    }

    const posts = () => Array.from(container.querySelectorAll('article.stand-in')).map((post) => [ post.dataset.slug, post.dataset.variant, post.dataset.edit ])

    it('Should open with the About menu and the page\'s heading', async function() {
        await renderAt('/about/news')

        expect(container.querySelectorAll('nav[aria-label="About"]').length).toBe(1)
        expect(container.querySelector('h1 .about-heading__title').textContent).toBe('News')
        expect(container.querySelector('h1 .about-heading__subtitle').textContent).toBe('from the people building Communities')
    })

    it('Should show a page of posts as entries, with a pager', async function() {
        mockQuery.current = { list: [ 'newest', 'older' ], meta: { count: 7, page: 1, pageSize: 5, numberOfPages: 2 } }
        await renderAt('/about/news')

        expect(posts()).toEqual([ [ 'newest', 'entry', 'false' ], [ 'older', 'entry', 'false' ] ])
        expect(container.querySelector('nav[aria-label="Pages of news"] .about-pager__position').textContent).toBe('Page 1 of 2')
        expect(container.querySelector('nav[aria-label="Pages of news"] a').textContent).toBe('Older')
    })

    it('Should give posts the Team\'s photos, by name', async function() {
        mockQuery.current = { list: [ 'newest' ], meta: { count: 1, page: 1, pageSize: 5, numberOfPages: 1 } }
        await renderAt('/about/news')

        expect(container.querySelector('article.stand-in').textContent).toBe('/about/team/daniel-bingham.jpg')
        expect(AUTHOR_PHOTOS['Nathalie Maréchal']).toBe('/about/team/nathalie-marechal.jpg')
        expect(container.querySelector('nav[aria-label="Pages of news"]')).toBeNull()
    })

    it('Should say when there\'s no news yet', async function() {
        mockQuery.current = { list: [], meta: { count: 0, page: 1, pageSize: 5, numberOfPages: 0 } }
        await renderAt('/about/news')

        expect(container.querySelector('.news-view__empty').textContent).toBe('There\'s no news yet.')
    })

    it('Should point back to the latest news from a page past the last, without a pager', async function() {
        mockQuery.current = { list: [], meta: { count: 7, page: 9, pageSize: 5, numberOfPages: 2 } }
        await renderAt('/about/news?page=9')

        expect(container.querySelector('.news-view__empty a').getAttribute('href')).toBe('/about/news')
        expect(container.querySelector('nav[aria-label="Pages of news"]')).toBeNull()
    })

    it('Should say when the news couldn\'t be retrieved', async function() {
        mockQuery.current = null
        mockQuery.request = { state: 'failed', response: { status: 500 }, error: { type: 'server-error' } }
        await renderAt('/about/news')

        expect(posts()).toEqual([])
        expect(container.querySelector('.news-view__stream .server-error')).not.toBeNull()
    })

    it('Should show a post on its own page, under a slim masthead, with the edit button for admins', async function() {
        await renderAt('/about/news/a-post')

        expect(container.querySelector('.about-masthead--slim nav[aria-label="About"]')).not.toBeNull()
        expect(container.querySelector('.about-masthead h1')).toBeNull()
        expect(posts()).toEqual([ [ 'a-post', 'page', 'true' ] ])
    })
})
