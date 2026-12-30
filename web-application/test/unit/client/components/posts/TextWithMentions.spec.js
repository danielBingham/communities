/**
 * @jest-environment jsdom
 */
/******************************************************************************
 * The text of posts and comments: which addresses in it become links, and
 * where they lead.
 ******************************************************************************/

jest.mock('/logger', () => ({
    __esModule: true,
    default: { error: jest.fn(), warn: jest.fn(), info: jest.fn(), debug: jest.fn(), verbose: jest.fn() }
}))

jest.mock('/components/users/UserMention', () => ({
    __esModule: true,
    default: ({ username }) => <b>@{ username }</b>
}))

import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import { configureStore } from '@reduxjs/toolkit'

import TextWithMentions from '/components/posts/TextWithMentions'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('TextWithMentions', function() {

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
     * Render a post's text, as it shows on communities.social.
     *
     * @param {string} text The text.
     *
     * @returns {Promise<void>}
     */
    const renderText = async function(text) {
        const store = configureStore({
            reducer: {
                system: (state = { host: 'https://communities.social', textZoom: 1 }) => state
            }
        })
        await act(async () => root.render(
            <Provider store={store}>
                <MemoryRouter>
                    <TextWithMentions text={text} />
                </MemoryRouter>
            </Provider>
        ))
    }

    const links = () => Array.from(container.querySelectorAll('a')).map((link) => [ link.getAttribute('href'), link.getAttribute('target') ])

    it('Should link to other sites in a new tab', async function() {
        await renderText('See https://example.com/a?b=1#c for more.')

        expect(links()).toEqual([ [ 'https://example.com/a?b=1#c', '_blank' ] ])
        expect(container.textContent).toBe('See https://example.com/a?b=1#c for more.')
    })

    it('Should link to our own pages inside the app', async function() {
        await renderText('See https://communities.social/news/1?b=1#comment-2 for more.')

        expect(links()).toEqual([ [ '/news/1?b=1#comment-2', null ] ])
    })

    it.each([
        'https://localhost/_capacitor_test',
        'https://localhost:8080/a/page',
        'https://communities.social/_capacitor_test',
        'https://communities.social/%5Fcapacitor_test',
        'https://communities.social//example.com/a/page'
    ])('Should show %s as text', async function(address) {
        await renderText(`See ${address} for more, @someone.`)

        expect(links()).toEqual([])
        expect(container.textContent).toBe(`See ${address} for more, @someone.`)
    })

    it('Should still link the other addresses in a text with one it shows as text', async function() {
        await renderText('https://example.com https://localhost/a https://example.org')

        expect(links().map((link) => link[0])).toEqual([ 'https://example.com', 'https://example.org' ])
        expect(container.textContent).toBe('https://example.com https://localhost/a https://example.org')
    })
})
