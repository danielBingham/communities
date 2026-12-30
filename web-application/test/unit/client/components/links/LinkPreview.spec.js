/**
 * @jest-environment jsdom
 */
/******************************************************************************
 * The preview of a post's link, and when it leads to the page it previews.
 ******************************************************************************/

jest.mock('/logger', () => ({
    __esModule: true,
    default: { error: jest.fn(), warn: jest.fn(), info: jest.fn(), debug: jest.fn(), verbose: jest.fn() }
}))

jest.mock('/lib/hooks/LinkPreview', () => ({ useLinkPreview: jest.fn() }))
jest.mock('/components/files/File', () => ({ __esModule: true, default: () => null }))
jest.mock('/components/ui/Image', () => ({ __esModule: true, default: () => null }))

import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'

import { useLinkPreview } from '/lib/hooks/LinkPreview'

import LinkPreview from '/components/links/view/LinkPreview'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('LinkPreview', function() {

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
     * Render the preview of a link.
     *
     * @param {string} url The address the preview is of.
     *
     * @returns {Promise<void>}
     */
    const renderPreview = async function(url) {
        useLinkPreview.mockReturnValue([
            { id: '1', url: url, title: 'A Page', siteName: 'A Site', description: 'About it.', imageUrl: '', fileId: null },
            null
        ])
        const store = configureStore({
            reducer: {
                system: (state = { host: 'https://communities.social', configuration: {} }) => state
            }
        })
        await act(async () => root.render(<Provider store={store}><LinkPreview id="1" /></Provider>))
    }

    it('Should lead to the page it previews', async function() {
        await renderPreview('https://example.com/a')

        const link = container.querySelector('.link-preview a')
        expect(link.getAttribute('href')).toBe('https://example.com/a')
        expect(link.querySelector('.link-preview__title').textContent).toBe('A Page')
    })

    it('Should show the preview without a link when it is not an address we link to', async function() {
        await renderPreview('https://localhost/a')

        expect(container.querySelector('a')).toBeNull()
        expect(container.querySelector('.link-preview__title').textContent).toBe('A Page')
        expect(container.querySelector('.link-preview__description').textContent).toBe('About it.')
    })
})
