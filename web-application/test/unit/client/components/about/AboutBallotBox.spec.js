/**
 * @jest-environment jsdom
 */
/******************************************************************************
 * The ballot box: a picture, named for screen readers, that bears the
 * Communities marque.
 ******************************************************************************/

import { act } from 'react'
import { createRoot } from 'react-dom/client'

import AboutBallotBox from '/components/about/AboutBallotBox'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('AboutBallotBox', function() {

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

    it('Should be a picture named for screen readers', async function() {
        await act(async () => root.render(<AboutBallotBox />))

        const svg = container.querySelector('svg')
        expect(svg.getAttribute('role')).toBe('img')
        expect(svg.getAttribute('aria-label')).toBe('A ballot going into a ballot box marked with the Communities logo.')
    })

    it('Should bear the Communities marque, and draw the ballot, its slot and the box', async function() {
        await act(async () => root.render(<AboutBallotBox />))

        expect(container.querySelector('.about-ballot-box__marque').getAttribute('d')).toMatch(/^M139\.2287029,0H0v139/)
        for (const part of [ 'ballot', 'check', 'lid', 'slot', 'box' ]) {
            expect(container.querySelector(`.about-ballot-box__${part}`)).not.toBeNull()
        }
    })

    it('Should add the classes it\'s given', async function() {
        await act(async () => root.render(<AboutBallotBox className="welcome-splash__ballot-box" />))

        const svg = container.querySelector('svg')
        expect(svg.classList.contains('about-ballot-box')).toBe(true)
        expect(svg.classList.contains('welcome-splash__ballot-box')).toBe(true)
    })
})
