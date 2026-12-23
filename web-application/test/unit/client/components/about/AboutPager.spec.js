/**
 * @jest-environment jsdom
 */
/******************************************************************************
 * The About pages' pager: links to the page before and after, with which
 * page this is between them.
 ******************************************************************************/

import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'

import AboutPager from '/components/about/AboutPager'
import { getPageSearch } from '/components/about/AboutPager/AboutPager'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('AboutPager', function() {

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

    const renderPager = async function(page, numberOfPages, path) {
        await act(async () => root.render(
            <MemoryRouter initialEntries={[ path ? path : `/about/news?page=${page}` ]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                <AboutPager page={page} numberOfPages={numberOfPages} label="Pages of news" previousText="Newer" nextText="Older" />
            </MemoryRouter>
        ))
    }

    const links = () => Array.from(container.querySelectorAll('a')).map((link) => [ link.textContent, link.getAttribute('href'), link.getAttribute('rel') ])

    it('Should link only to the next page from the first', async function() {
        await renderPager(1, 3)

        expect(container.querySelector('nav').getAttribute('aria-label')).toBe('Pages of news')
        expect(container.querySelector('.about-pager__position').textContent).toBe('Page 1 of 3')
        expect(links()).toEqual([ [ 'Older', '/about/news?page=2', 'next' ] ])
    })

    it('Should link both ways from a middle page', async function() {
        await renderPager(2, 3)

        expect(links()).toEqual([
            [ 'Newer', '/about/news?page=1', 'prev' ],
            [ 'Older', '/about/news?page=3', 'next' ]
        ])
    })

    it('Should link only to the previous page from the last', async function() {
        await renderPager(3, 3)

        expect(links()).toEqual([ [ 'Newer', '/about/news?page=2', 'prev' ] ])
    })

    it('Should show nothing when there\'s only one page', async function() {
        await renderPager(1, 1)

        expect(container.querySelector('nav')).toBeNull()
    })

    it('Should keep the address\'s other parameters', function() {
        expect(getPageSearch('?page=2&tag=releases', 3)).toBe('?page=3&tag=releases')
        expect(getPageSearch('', 2)).toBe('?page=2')
    })
})
