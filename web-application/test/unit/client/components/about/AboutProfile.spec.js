/**
 * @jest-environment jsdom
 */
/******************************************************************************
 * A person on the About pages: their photo, their name as a heading that
 * labels the profile, their role if they have one, and their bio.
 ******************************************************************************/

import { act } from 'react'
import { createRoot } from 'react-dom/client'

import AboutProfile from '/components/about/AboutProfile'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('AboutProfile', function() {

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

    const profile = () => container.querySelector('article')

    it('Should show the person, labelled by their name', async function() {
        await act(async () => root.render(
            <AboutProfile id="ada-lovelace" name="Ada Lovelace" role="Founder" photo="https://example.com/ada.jpg" size="feature" level={2}>
                <p id="bio">The bio.</p>
            </AboutProfile>
        ))

        expect(profile().id).toBe('ada-lovelace')
        expect(profile().classList.contains('about-profile--feature')).toBe(true)
        expect(profile().getAttribute('aria-labelledby')).toBe('ada-lovelace-name')

        const name = container.querySelector('#ada-lovelace-name')
        expect(name.tagName).toBe('H2')
        expect(name.textContent).toBe('Ada Lovelace')
        expect(container.querySelector('.about-profile__role').textContent).toBe('Founder')
        expect(container.querySelector('.about-profile__bio #bio')).not.toBeNull()

        const photo = container.querySelector('img')
        expect(photo.getAttribute('src')).toBe('https://example.com/ada.jpg')
        expect(photo.getAttribute('alt')).toBe('')
        expect(photo.getAttribute('loading')).toBe('eager')
    })

    it('Should default to a standard profile, with an h3 and a lazy photo, and no role', async function() {
        await act(async () => root.render(
            <AboutProfile id="grace-hopper" name="Grace Hopper" photo="https://example.com/grace.jpg">
                <p>The bio.</p>
            </AboutProfile>
        ))

        expect(profile().classList.contains('about-profile--standard')).toBe(true)
        expect(container.querySelector('#grace-hopper-name').tagName).toBe('H3')
        expect(container.querySelector('.about-profile__role')).toBeNull()
        expect(container.querySelector('img').getAttribute('loading')).toBe('lazy')
    })
})
