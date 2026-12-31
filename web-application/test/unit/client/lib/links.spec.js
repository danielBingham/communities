/******************************************************************************
 * Which addresses the client links to: the ones people write in posts, and
 * the ones that open the native apps.  And what the hash at the end of a link
 * points to.
 ******************************************************************************/

import { isLinkable, getHashId } from '/lib/links'

const HOST = 'https://communities.social'
const LOCAL_HOST = 'https://localhost:3000'

describe('isLinkable()', function() {

    it.each([
        'https://example.com',
        'http://example.com/a/page?with=a&query=1#and-a-hash',
        'https://communities.social',
        'https://communities.social/news/7c0f4d8e-0000-4000-8000-000000000000#comment-1',
        'https://localhost.example.com/',
        'https://example.com/localhost',
        'https://example.com//a//page',
        'https://example.com/100%',
        'https://example.com/caf%C3%A9'
    ])('Should link to %s', function(href) {
        expect(isLinkable(href, HOST)).toBe(true)
    })

    it.each([
        'https://localhost',
        'https://localhost/a/page',
        'https://LOCALHOST/a/page',
        'https://localhost./a/page',
        'https://localhost:8080/a/page',
        'https://user@localhost/a/page',
        'http://localhost/a/page',
        'capacitor://localhost/a/page'
    ])('Should not link to the reader\'s own device: %s', function(href) {
        expect(isLinkable(href, HOST)).toBe(false)
    })

    it.each([
        'https://communities.social/_capacitor_test',
        'https://communities.social/_CAPACITOR_test',
        'https://communities.social/%5Fcapacitor%5ftest',
        'https://communities.social/%5Fcapacitor_test/100%',
        'https://communities.social/a/../_capacitor_test',
        'https://communities.social/%2F_capacitor_test',
        'https://example.com/_capacitor_test'
    ])('Should not link to a path the native apps keep for themselves: %s', function(href) {
        expect(isLinkable(href, HOST)).toBe(false)
    })

    it.each([
        'https://communities.social//example.com/a/page',
        'https://communities.social/\\example.com/a/page',
        'https://communities.social//localhost/_capacitor_test'
    ])('Should not link to an address on our host that leads to another: %s', function(href) {
        expect(isLinkable(href, HOST)).toBe(false)
    })

    it.each([ '', 'not a url', '/a/page', null, undefined ])('Should not link to %p, which is not a complete URL', function(href) {
        expect(isLinkable(href, HOST)).toBe(false)
    })

    it('Should link to localhost when Communities is running there', function() {
        expect(isLinkable('https://localhost:3000/a/page', LOCAL_HOST)).toBe(true)
        expect(isLinkable('https://localhost:3000/_capacitor_test', LOCAL_HOST)).toBe(false)
    })
})

describe('getHashId()', function() {

    it.each([ '', '#', null, undefined ])('Should get nothing from %p, which does not point anywhere', function(hash) {
        expect(getHashId(hash)).toBe('')
    })

    it.each([
        [ '#funded-by-you', 'funded-by-you' ],
        [ '#comment-7c0f4d8e-0000-4000-8000-000000000001', 'comment-7c0f4d8e-0000-4000-8000-000000000001' ],
        [ '#1', '1' ],
        [ '##', '#' ],
        [ '#a=b?c/d', 'a=b?c/d' ],
        [ '#caf%C3%A9', 'café' ],
        [ '#café', 'café' ],
        [ '#100%25', '100%' ]
    ])('Should get the id %s points to', function(hash, id) {
        expect(getHashId(hash)).toBe(id)
    })

    it.each([
        [ '#%', '%' ],
        [ '#100%', '100%' ],
        [ '#%E0%A4%A', '%E0%A4%A' ],
        [ '#%ff', '%ff' ]
    ])('Should take %s, whose escape is malformed, as it is written', function(hash, id) {
        expect(getHashId(hash)).toBe(id)
    })
})
