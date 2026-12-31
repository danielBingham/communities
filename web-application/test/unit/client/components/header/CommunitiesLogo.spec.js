/**
 * @jest-environment jsdom
 */
/******************************************************************************
 * The logo's link to the site's root: inside the router it navigates without
 * reloading the app, and outside of it, where the error page shows it, it's a
 * plain link that loads the site again.
 ******************************************************************************/

jest.mock('/assets/communities-logo.svg', () => 'communities-logo.svg', { virtual: true })
jest.mock('/assets/communities-marque.svg', () => 'communities-marque.svg', { virtual: true })

import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter, useLocation } from 'react-router-dom'

import CommunitiesLogo from '/components/header/CommunitiesLogo'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('CommunitiesLogo', function() {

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

    const link = () => container.querySelector('a.communities-logo')

    /**
     * Click the logo, and find out who handled the click.
     *
     * @returns {Promise<boolean>} `true` if the browser was left to follow the
     * link itself, which reloads the app, `false` if the router handled it.
     */
    const clickReloads = async function() {
        let reloads = null
        // Look once React has handled the click, then stop jsdom from trying
        // to follow the link, which it can't do.
        const onClick = function(event) {
            reloads = ! event.defaultPrevented
            event.preventDefault()
        }

        window.addEventListener('click', onClick)
        await act(async () => link().dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 })))
        window.removeEventListener('click', onClick)

        return reloads
    }

    it('Should navigate without reloading the app inside a router', async function() {
        const Path = () => <span id="path">{ useLocation().pathname }</span>
        await act(async () => root.render(
            <MemoryRouter initialEntries={[ '/about' ]}>
                <CommunitiesLogo />
                <Path />
            </MemoryRouter>
        ))

        expect(link().getAttribute('href')).toBe('/')
        expect(await clickReloads()).toBe(false)
        expect(container.querySelector('#path').textContent).toBe('/')
    })

    it('Should be a plain link that reloads the app outside of a router', async function() {
        await act(async () => root.render(<CommunitiesLogo />))

        expect(link().getAttribute('href')).toBe('/')
        expect(await clickReloads()).toBe(true)
    })

    it('Should look and read the same inside and outside of a router', async function() {
        await act(async () => root.render(<CommunitiesLogo type="logo" className="header__logo" />))
        const outside = link()
        expect(Array.from(outside.classList)).toEqual([ 'communities-logo', 'communities-logo__always-logo', 'header__logo' ])
        expect(outside.getAttribute('aria-label')).toBe('Communities')
        const outsideContents = outside.innerHTML

        await act(async () => root.render(
            <MemoryRouter initialEntries={[ '/about' ]}>
                <CommunitiesLogo type="logo" className="header__logo" />
            </MemoryRouter>
        ))
        expect(Array.from(link().classList)).toEqual([ 'communities-logo', 'communities-logo__always-logo', 'header__logo' ])
        expect(link().getAttribute('aria-label')).toBe('Communities')
        expect(link().innerHTML).toBe(outsideContents)
    })
})
