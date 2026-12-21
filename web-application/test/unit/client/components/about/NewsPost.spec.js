/**
 * @jest-environment jsdom
 */
/******************************************************************************
 * A News post: in the list, its date, title, byline and content, with only
 * the opening of a long post; on its own page, all of it, under its title.
 ******************************************************************************/

jest.mock('/logger', () => ({
    __esModule: true,
    default: { error: jest.fn(), warn: jest.fn(), info: jest.fn(), debug: jest.fn(), verbose: jest.fn() }
}))

// react-markdown only ships as an ES module, which Jest doesn't transform.
// The Markdown is rendered as plain text, through the heading components so
// they can be checked.
jest.mock('react-markdown', () => function ReactMarkdown({ children, components }) {
    const H1 = components?.h1
    return (
        <div className="markdown">
            { H1 && <H1>Heading</H1> }
            <p>{ children }</p>
        </div>
    )
})

const mockNews = { current: undefined, request: null }
jest.mock('/lib/hooks/News', () => ({
    useNews: () => [ mockNews.current, mockNews.request, jest.fn() ]
}))

import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import { configureStore } from '@reduxjs/toolkit'

import NewsPost from '/components/about/NewsPost'
import { getAuthorPhotoPath } from '/components/about/NewsPost/NewsPost'
import { LONG_POST_WORDS } from '/lib/news'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const HOST = 'https://communities.example/'

const SHORT = {
    slug: '03-06-2026-release',
    title: 'Release 0.11.0',
    date: '03/06/2026',
    author: 'Daniel Bingham',
    content: 'Release 0.11.0 has been deployed!'
}

const LONG = {
    ...SHORT,
    slug: '09-30-2026-essay',
    title: 'An Essay',
    content: Array.from({ length: 8 }, (_, i) => `Paragraph ${i} ` + 'word '.repeat(LONG_POST_WORDS / 4)).join('\n\n')
}

describe('NewsPost', function() {

    let container = null
    let root = null

    beforeEach(function() {
        container = document.createElement('div')
        document.body.appendChild(container)
        root = createRoot(container)
        mockNews.current = undefined
        mockNews.request = null
    })

    afterEach(async function() {
        await act(async () => root.unmount())
        container.remove()
    })

    const renderPost = async function(props, currentUser) {
        const store = configureStore({
            reducer: {
                authentication: (state = { currentUser: currentUser ? currentUser : null }) => state,
                system: (state = { host: HOST }) => state
            }
        })
        await act(async () => root.render(
            <Provider store={store}>
                <MemoryRouter initialEntries={[ '/about/news' ]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                    <NewsPost slug="any" {...props} />
                </MemoryRouter>
            </Provider>
        ))
    }

    describe('in the list', function() {
        it('Should show its date, its title linking to it, its byline, and all of a short post', async function() {
            mockNews.current = SHORT
            await renderPost({ variant: 'entry', authorPhotos: { 'Daniel Bingham': '/about/team/daniel-bingham.jpg' } })

            const article = container.querySelector('article.news-post--entry')
            expect(article.getAttribute('aria-labelledby')).toBe(`news-post-${SHORT.slug}`)
            expect(article.querySelector('.news-post__date time').getAttribute('datetime')).toBe('2026-03-06')
            expect(article.querySelector('.news-post__date').textContent).toBe('Mar 6, 2026')

            const title = article.querySelector('h2.news-post__title a')
            expect(title.textContent).toBe('Release 0.11.0')
            expect(title.getAttribute('href')).toBe(`/about/news/${SHORT.slug}`)

            expect(article.querySelector('.news-post__author').textContent).toBe('Daniel Bingham')
            expect(article.querySelector('.news-post__meta').textContent).toBe('1 min read')
            expect(article.querySelector('.news-post__avatar').getAttribute('src')).toBe(`${HOST}about/team/daniel-bingham.jpg`)

            expect(article.querySelector('.news-post__body--excerpt')).toBeNull()
            expect(article.querySelector('.news-post__body').textContent).toContain(SHORT.content)
            expect(article.querySelector('.news-post__keep-reading')).toBeNull()
        })

        it('Should show only the opening of a long post, with a link to read the rest', async function() {
            mockNews.current = LONG
            await renderPost({ variant: 'entry' })

            const body = container.querySelector('.news-post__body--excerpt')
            expect(body).not.toBeNull()
            expect(body.textContent).toContain('Paragraph 0')
            expect(body.textContent).not.toContain('Paragraph 7')

            const keepReading = container.querySelector('.news-post__keep-reading a')
            expect(keepReading.getAttribute('href')).toBe(`/about/news/${LONG.slug}`)
            expect(keepReading.textContent).toBe('Keep reading: An Essay')
        })

        it('Should set the post\'s own headings under its title', async function() {
            mockNews.current = SHORT
            await renderPost({ variant: 'entry' })

            expect(container.querySelector('.news-post__body h3').textContent).toBe('Heading')
        })

        it('Should find the author\'s photo when the post writes their name a little differently', async function() {
            mockNews.current = { ...SHORT, author: 'daniel  bingham ' }
            await renderPost({ variant: 'entry', authorPhotos: { 'Daniel Bingham': '/about/team/daniel-bingham.jpg' } })

            expect(container.querySelector('.news-post__avatar').getAttribute('src')).toBe(`${HOST}about/team/daniel-bingham.jpg`)
        })

        it('Should leave out the photo of an author it has none for', async function() {
            mockNews.current = { ...SHORT, author: 'Someone Else' }
            await renderPost({ variant: 'entry', authorPhotos: { 'Daniel Bingham': '/about/team/daniel-bingham.jpg' } })

            expect(container.querySelector('.news-post__avatar')).toBeNull()
            expect(container.querySelector('.news-post__author').textContent).toBe('Someone Else')
        })

        it('Should not give a site admin the edit button in the list', async function() {
            mockNews.current = SHORT
            await renderPost({ variant: 'entry' }, { id: 'admin', siteRole: 'admin' })

            expect(container.querySelector('.news-post__controls')).toBeNull()
        })
    })

    describe('on its own page', function() {
        it('Should show a link back, its title, when it was posted, and all of it', async function() {
            mockNews.current = LONG
            await renderPost({ variant: 'page', showEditButton: true })

            const article = container.querySelector('article.news-post--page')
            expect(article.querySelector('a.news-post__back').getAttribute('href')).toBe('/about/news')
            expect(article.querySelector('h1.news-post__title').textContent).toBe('An Essay')
            expect(article.querySelector('.news-post__meta').textContent).toBe('March 6, 2026·4 min read')
            expect(article.querySelector('.news-post__body--excerpt')).toBeNull()
            expect(article.querySelector('.news-post__body').textContent).toContain('Paragraph 7')
            expect(article.querySelector('.news-post__keep-reading')).toBeNull()
        })

        it('Should set a # heading in the post as an h2, under the page\'s h1', async function() {
            mockNews.current = SHORT
            await renderPost({ variant: 'page' })

            expect(container.querySelector('.news-post__body h1')).toBeNull()
            expect(container.querySelector('.news-post__body h2').textContent).toBe('Heading')
        })

        it('Should give a site admin the edit button', async function() {
            mockNews.current = SHORT
            await renderPost({ variant: 'page', showEditButton: true }, { id: 'admin', siteRole: 'admin' })

            expect(container.querySelector('.news-post__controls').textContent).toContain('Edit Post')
        })

        it('Should not give anyone else the edit button', async function() {
            mockNews.current = SHORT
            await renderPost({ variant: 'page', showEditButton: true }, { id: 'user', siteRole: 'user' })

            expect(container.querySelector('.news-post__controls')).toBeNull()
        })

        it('Should say a post that doesn\'t exist wasn\'t found', async function() {
            mockNews.current = null
            await renderPost({ variant: 'page' })

            expect(container.textContent).toContain('Not Found')
            expect(container.querySelector('article.news-post')).toBeNull()
        })
    })

    describe('getAuthorPhotoPath()', function() {
        const photos = { 'Daniel Bingham': '/about/team/daniel-bingham.jpg', 'Nathalie Maréchal': '/about/team/nathalie-marechal.jpg' }

        it('Should find the photo by the author\'s name, however it\'s written', function() {
            expect(getAuthorPhotoPath(photos, 'Daniel Bingham')).toBe('/about/team/daniel-bingham.jpg')
            expect(getAuthorPhotoPath(photos, 'DANIEL BINGHAM')).toBe('/about/team/daniel-bingham.jpg')
            expect(getAuthorPhotoPath(photos, 'Nathalie Marechal')).toBe('/about/team/nathalie-marechal.jpg')
        })

        it('Should find none for someone else, for no author, or with no photos', function() {
            expect(getAuthorPhotoPath(photos, 'Dark Mode Tester')).toBeNull()
            expect(getAuthorPhotoPath(photos, undefined)).toBeNull()
            expect(getAuthorPhotoPath(undefined, 'Daniel Bingham')).toBeNull()
        })
    })
})
