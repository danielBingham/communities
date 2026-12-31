/**
 * @jest-environment jsdom
 */
/******************************************************************************
 * Where the page scrolls to when its address changes: the part of the page a
 * link's hash points to, or the top.  Links come from anywhere, so nothing
 * after the # may crash the page.
 ******************************************************************************/

import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter, useNavigate } from 'react-router-dom'

import { useScrollRestoration } from '/lib/hooks/useScrollRestoration'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('useScrollRestoration()', function() {

    let container = null
    let root = null
    let navigate = null

    // The ids of the elements that have been scrolled to, in order.
    let scrolledTo = null

    beforeEach(function() {
        scrolledTo = []
        window.scrollTo = jest.fn()
        // jsdom doesn't lay pages out, so it doesn't have scrollIntoView().
        window.HTMLElement.prototype.scrollIntoView = function() {
            scrolledTo.push(this.id)
        }

        container = document.createElement('div')
        document.body.appendChild(container)
        root = createRoot(container)
    })

    afterEach(async function() {
        await act(async () => root.unmount())
        container.remove()
        delete window.HTMLElement.prototype.scrollIntoView
        navigate = null
    })

    /**
     * A page with parts to link to, which runs the hook as RootLayout does.
     *
     * @returns {JSX.Element}
     */
    const Page = function() {
        navigate = useNavigate()
        useScrollRestoration()
        return (
            <>
                <p id="funded-by-you">Funded by you</p>
                <p id="1">One</p>
                <p id="café">Café</p>
            </>
        )
    }

    /**
     * Open the page at `path`.
     *
     * @param {string} path The page's path, with any hash.
     *
     * @returns {Promise<void>}
     */
    const openAt = async function(path) {
        await act(async () => root.render(
            <MemoryRouter initialEntries={[ path ]}>
                <Page />
            </MemoryRouter>
        ))
    }

    it.each([ '/about', '/about#' ])('Should scroll to the top for %s, which has no hash', async function(path) {
        await openAt(path)

        expect(window.scrollTo.mock.calls).toEqual([ [ 0, 0 ] ])
        expect(scrolledTo).toEqual([])
    })

    it.each([
        [ '/about#funded-by-you', 'funded-by-you' ],
        [ '/about#1', '1' ],
        [ '/about#caf%C3%A9', 'café' ],
        [ '/about#café', 'café' ]
    ])('Should scroll to the part of the page %s points to', async function(path, id) {
        await openAt(path)

        expect(scrolledTo).toEqual([ id ])
        expect(window.scrollTo).not.toHaveBeenCalled()
    })

    it.each([
        '/about#not-a-part',
        '/about#2',
        '/about#funded-by-you?utm_source=newsletter',
        '/about#a=b',
        '/about#/a/path',
        '/about#:~:text=a%20cooperative',
        '/about#p[',
        '/about##',
        '/about#%',
        '/about#100%',
        '/about#%E0%A4%A'
    ])('Should show the page, and stay where it is, for %s, which points to nothing', async function(path) {
        await openAt(path)

        expect(container.textContent).toContain('Funded by you')
        expect(scrolledTo).toEqual([])
        expect(window.scrollTo).not.toHaveBeenCalled()
    })

    it('Should survive a bad link followed from a page in the app, and scroll for the next one', async function() {
        await openAt('/about')

        await act(async () => navigate('/about#1?a=b'))
        expect(container.textContent).toContain('Funded by you')
        expect(scrolledTo).toEqual([])

        await act(async () => navigate('/about#funded-by-you'))
        expect(scrolledTo).toEqual([ 'funded-by-you' ])
    })
})
