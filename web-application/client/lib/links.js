/******************************************************************************
 *
 *  Communities -- Non-profit, cooperative social media
 *  Copyright (C) 2022 - 2024 Daniel Bingham
 *
 *  This program is free software: you can redistribute it and/or modify
 *  it under the terms of the GNU Affero General Public License as published
 *  by the Free Software Foundation, either version 3 of the License, or
 *  (at your option) any later version.
 *
 *  This program is distributed in the hope that it will be useful,
 *  but WITHOUT ANY WARRANTY; without even the implied warranty of
 *  MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 *  GNU Affero General Public License for more details.
 *
 *  You should have received a copy of the GNU Affero General Public License
 *  along with this program.  If not, see <https://www.gnu.org/licenses/>.
 *
 ******************************************************************************/

/**
 * The start of the paths the native apps keep for themselves.  They aren't
 * pages.
 */
const NATIVE_PATH_PREFIX = '/_capacitor_'

/**
 * Whether an address is one we should link to: a page anyone could open.
 * Addresses people write in posts, and ones that open the apps, can be ones
 * that only mean something on the reader's own device, or that aren't what
 * they look like.  Show those as text, rather than as links.
 *
 * Not linkable:
 *  - `localhost`, which is the reader's own device, unless that's where
 *    Communities is running (in development).
 *  - Paths the native apps keep for themselves.
 *  - Addresses on our own host whose path starts with `//`, which the router
 *    takes for the address of another site.
 *  - Anything that isn't a complete URL.
 *
 * @param {string} href The address, as a complete URL.
 * @param {string} host The URL Communities is served from, `system.host` in
 * the store.
 *
 * @returns {boolean}
 */
export const isLinkable = function(href, host) {
    let url = null
    let hostUrl = null
    try {
        url = new URL(href)
        hostUrl = new URL(host)
    } catch (error) {
        return false
    }

    const hostname = url.hostname.replace(/\.$/, '')
    if ( hostname === 'localhost' && hostUrl.hostname !== 'localhost' ) {
        return false
    }

    if ( hostname === hostUrl.hostname && url.pathname.startsWith('//') ) {
        return false
    }

    // Escaped characters are the same path, so compare them unescaped.  This
    // isn't decodeURIComponent() because that throws on a malformed escape,
    // which not everything that reads the path does.
    const path = url.pathname
        .replace(/%([0-9a-f]{2})/gi, (match, hex) => String.fromCharCode(parseInt(hex, 16)))
        .replace(/^\/+/, '/')
    return ! path.toLowerCase().startsWith(NATIVE_PATH_PREFIX)
}

/**
 * Get the id of the part of the page a link's hash points to, to compare with
 * an element's or to look one up with `document.getElementById()`.
 *
 * Links come from anywhere, so a hash can be anything.  Never give one to
 * `document.querySelector()`, which throws on any that isn't a valid CSS
 * selector (`#1`, `#a=b`), or to `decodeURIComponent()` on its own, which
 * throws on a malformed escape (`#100%`).  Either crashes the page.
 *
 * @param {string} [hash] The hash, from the router's location, with its `#`.
 *
 * @returns {string} The id, or '' if the link doesn't point to a part of the
 * page.  There may be no element with it.
 */
export const getHashId = function(hash) {
    if ( ! hash ) {
        return ''
    }

    const id = hash.replace(/^#/, '')
    try {
        return decodeURIComponent(id)
    } catch (error) {
        // It has a malformed escape, so take it as it's written.
        return id
    }
}
