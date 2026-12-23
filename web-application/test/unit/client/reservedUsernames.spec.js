/******************************************************************************
 * The reserved usernames (`lib.usernames` in @communities/shared) against the
 * client's routes: a user named after a page at the root of the site would
 * have a profile nobody could reach, since the page wins.
 *
 * Reads the routes out of App.js's source, because rendering App would need
 * the whole client.
 ******************************************************************************/

const fs = require('fs')
const path = require('path')

const { lib } = require('@communities/shared')

const APP_PATH = path.join(__dirname, '../../../client/App.js')

/**
 * Get the first segment of each absolute route in App.js, leaving out the
 * ones that are parameters (`/:slug`, the profile itself).
 *
 * @returns {string[]} The segments, such as 'about' and 'group'.
 */
const getRootSegments = function() {
    const source = fs.readFileSync(APP_PATH, 'utf8')
    const segments = [ ...source.matchAll(/<Route\s+path="\/([^"\/]+)/g) ].map((match) => match[1])
    return [ ...new Set(segments) ].filter((segment) => ! segment.startsWith(':'))
}

describe('Reserved usernames', function() {
    it('Should find the routes in App.js', function() {
        expect(getRootSegments()).toEqual(expect.arrayContaining([ 'about', 'admin', 'group', 'login' ]))
    })

    it('Should include every page at the root of the site', function() {
        // Usernames are at least two characters, so nobody can take the
        // single letter pages (`/f/:slug`, `/g/:slug` and `/p/:slug`).
        const available = getRootSegments()
            .filter((segment) => segment.length > 1 && ! lib.usernames.isReservedUsername(segment))

        // If this fails, add the page to RESERVED_USERNAMES in
        // packages/shared/lib/usernames.js.
        expect(available).toEqual([])
    })
})
