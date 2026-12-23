/**
 * @jest-environment jsdom
 */
/******************************************************************************
 * NewsForm's author: one of the people on the Team page, whose photos go in
 * the bylines.  A new post starts out from whichever of them the admin's
 * account is named for, and an edit from the post's author; either can be
 * changed.
 ******************************************************************************/

jest.mock('/logger', () => ({
    __esModule: true,
    default: { error: jest.fn(), warn: jest.fn(), info: jest.fn(), debug: jest.fn(), verbose: jest.fn() }
}))

const mockNews = { current: undefined }
jest.mock('/lib/hooks/News', () => ({
    useNews: () => [ mockNews.current, null, jest.fn() ]
}))

const mockMakeRequest = jest.fn()
jest.mock('/lib/hooks/useRequest', () => ({
    useRequest: () => [ null, mockMakeRequest ]
}))

jest.mock('/state/News', () => ({
    postNews: jest.fn((news) => ({ type: 'postNews', news: news })),
    patchNews: jest.fn((news) => ({ type: 'patchNews', news: news })),
    deleteNews: jest.fn((news) => ({ type: 'deleteNews', news: news }))
}))

import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import { configureStore } from '@reduxjs/toolkit'

import { postNews, patchNews } from '/state/News'

import NewsForm from '/components/about/NewsForm'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const AUTHORS = [
    { name: 'Daniel Bingham', role: 'Founder, Lead Developer' },
    { name: 'Nathalie Maréchal', role: 'Advisory Board' }
]

const POST = {
    slug: '12-21-2026-a-post',
    title: 'A Post',
    date: '12/21/2026',
    author: 'Dark Mode Tester',
    summary: 'A post.',
    content: 'Some words.'
}

describe('NewsForm', function() {

    let container = null
    let root = null

    beforeEach(function() {
        container = document.createElement('div')
        document.body.appendChild(container)
        root = createRoot(container)
        localStorage.clear()
        mockNews.current = undefined
        mockMakeRequest.mockClear()
        postNews.mockClear()
        patchNews.mockClear()
    })

    afterEach(async function() {
        await act(async () => root.unmount())
        container.remove()
    })

    /**
     * Render the form, for a new post or, with `slug`, to edit one.
     *
     * @param {string} accountName The name on the admin's account.
     * @param {string} [slug] The post to edit.
     *
     * @returns {Promise<void>}
     */
    const renderForm = async function(accountName, slug) {
        const store = configureStore({
            reducer: {
                authentication: (state = { currentUser: { id: 'admin', name: accountName } }) => state
            }
        })
        await act(async () => root.render(
            <Provider store={store}>
                <MemoryRouter initialEntries={[ '/admin/news/create' ]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                    <NewsForm slug={slug} authors={AUTHORS} />
                </MemoryRouter>
            </Provider>
        ))
    }

    /**
     * The author choices: each one's name, explanation, and whether it's
     * chosen.
     *
     * @returns {Array[]}
     */
    const choices = () => Array.from(container.querySelectorAll('[role="radiogroup"] .radio-option')).map((option) => [
        option.querySelector('input').value,
        option.querySelector('.radio-option__explanation').textContent,
        option.querySelector('input').checked
    ])

    /**
     * Type `value` into the field named `name`, as React sees typing.
     *
     * @param {string} name The field's name.
     * @param {string} value What to type.
     *
     * @returns {Promise<void>}
     */
    const type = async function(name, value) {
        const field = container.querySelector(`[name="${name}"]`)
        const prototype = field.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype
        await act(async () => {
            Object.getOwnPropertyDescriptor(prototype, 'value').set.call(field, value)
            field.dispatchEvent(new Event('input', { bubbles: true }))
        })
    }

    const choose = async (name) => await act(async () => container.querySelector(`input[name="author"][value="${name}"]`).click())

    const submit = async () => await act(async () => container.querySelector('input[type="submit"]').click())

    it('Should offer the people on the Team page as the author, labelled with their roles', async function() {
        await renderForm('Daniel Bingham')

        expect(container.querySelector('[role="radiogroup"]').getAttribute('aria-labelledby')).not.toBeNull()
        expect(choices()).toEqual([
            [ 'Daniel Bingham', 'Founder, Lead Developer', true ],
            [ 'Nathalie Maréchal', 'Advisory Board', false ]
        ])
    })

    it('Should start a new post from the person the admin\'s account is named for, however the account writes it', async function() {
        await renderForm('  daniel  bingham ')

        expect(choices()).toEqual([
            [ 'Daniel Bingham', 'Founder, Lead Developer', true ],
            [ 'Nathalie Maréchal', 'Advisory Board', false ]
        ])
    })

    it('Should start a new post from the account\'s own name when it isn\'t on the Team page, saying it has no photo', async function() {
        await renderForm('Dark Mode Tester')

        expect(choices()).toEqual([
            [ 'Daniel Bingham', 'Founder, Lead Developer', false ],
            [ 'Nathalie Maréchal', 'Advisory Board', false ],
            [ 'Dark Mode Tester', 'Not on the Team page, so the byline won\'t have a photo.', true ]
        ])
    })

    it('Should post the author that\'s chosen', async function() {
        await renderForm('Daniel Bingham')

        await choose('Nathalie Maréchal')
        expect(localStorage.getItem('news.draft.author')).toBe(JSON.stringify('Nathalie Maréchal'))

        await type('title', 'A Guest Post')
        await type('summary', 'A post by an advisor.')
        await type('content', 'Hello!')
        await submit()

        expect(postNews).toHaveBeenCalledTimes(1)
        expect(postNews.mock.calls[0][0]).toMatchObject({ title: 'A Guest Post', author: 'Nathalie Maréchal' })
        expect(mockMakeRequest).toHaveBeenCalledTimes(1)
    })

    it('Should start an edit from the post\'s author, and save a change to it', async function() {
        mockNews.current = POST
        await renderForm('Daniel Bingham', POST.slug)

        expect(choices()).toEqual([
            [ 'Daniel Bingham', 'Founder, Lead Developer', false ],
            [ 'Nathalie Maréchal', 'Advisory Board', false ],
            [ 'Dark Mode Tester', 'Not on the Team page, so the byline won\'t have a photo.', true ]
        ])

        await choose('Daniel Bingham')
        await submit()

        expect(patchNews).toHaveBeenCalledTimes(1)
        expect(patchNews.mock.calls[0][0]).toMatchObject({ slug: POST.slug, author: 'Daniel Bingham' })
    })

    it('Should keep the post\'s author when an edit doesn\'t change it', async function() {
        mockNews.current = { ...POST, author: 'Daniel Bingham' }
        await renderForm('Dark Mode Tester', POST.slug)

        await type('title', 'A Better Title')
        await submit()

        expect(patchNews.mock.calls[0][0]).toMatchObject({ title: 'A Better Title', author: 'Daniel Bingham' })
    })
})
