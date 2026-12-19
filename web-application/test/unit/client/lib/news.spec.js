/******************************************************************************
 * Helpers for showing News posts: their dates, how long they take to read,
 * and the opening of a long post.
 ******************************************************************************/

import {
    formatNewsDate,
    getNewsDateTime,
    getMarkdownWords,
    getReadingMinutes,
    isLongNewsPost,
    getNewsExcerpt,
    parseNewsDate,
    LONG_POST_WORDS
} from '/lib/news'

const words = (count) => Array.from({ length: count }, (_, i) => `word${i}`).join(' ')

describe('lib/news', function() {

    describe('formatNewsDate()', function() {
        it('Should format MM/DD/YYYY short, or long', function() {
            expect(formatNewsDate('09/29/2026')).toBe('Sep 29, 2026')
            expect(formatNewsDate('09/29/2026', 'long')).toBe('September 29, 2026')
            expect(formatNewsDate('01/05/2025', 'long')).toBe('January 5, 2025')
        })

        it('Should give back a date it can\'t read as it is', function() {
            expect(formatNewsDate('2026-09-29')).toBe('2026-09-29')
            expect(formatNewsDate('13/01/2026')).toBe('13/01/2026')
            expect(formatNewsDate(undefined)).toBeUndefined()
        })
    })

    describe('parseNewsDate()', function() {
        it('Should read the parts directly, so the time zone can\'t shift them', function() {
            expect(parseNewsDate('12/31/2025')).toEqual({ year: 2025, month: 12, day: 31 })
            expect(parseNewsDate('00/10/2025')).toBeNull()
        })
    })

    describe('getNewsDateTime()', function() {
        it('Should give the date as YYYY-MM-DD', function() {
            expect(getNewsDateTime('09/29/2026')).toBe('2026-09-29')
            expect(getNewsDateTime('nonsense')).toBeUndefined()
        })
    })

    describe('getMarkdownWords()', function() {
        it('Should count a link\'s text, not its address, nor the Markdown', function() {
            expect(getMarkdownWords('## A heading\n\nSome *very* [linked words](https://example.com/a/long/address) here.\n\n- one\n- two'))
                .toEqual([ 'A', 'heading', 'Some', 'very', 'linked', 'words', 'here.', 'one', 'two' ])
            expect(getMarkdownWords(null)).toEqual([])
        })
    })

    describe('getReadingMinutes()', function() {
        it('Should give at least a minute, rounding to the nearest', function() {
            expect(getReadingMinutes('Short.')).toBe(1)
            expect(getReadingMinutes(words(460))).toBe(2)
            expect(getReadingMinutes(words(2070))).toBe(9)
        })
    })

    describe('isLongNewsPost()', function() {
        it('Should be true past LONG_POST_WORDS words', function() {
            expect(isLongNewsPost(words(LONG_POST_WORDS))).toBe(false)
            expect(isLongNewsPost(words(LONG_POST_WORDS + 1))).toBe(true)
        })
    })

    describe('getNewsExcerpt()', function() {
        it('Should take whole blocks until it has about enough words', function() {
            const markdown = [ words(50), words(50), words(50), words(50) ].join('\n\n')

            expect(getNewsExcerpt(markdown, 120)).toBe([ words(50), words(50), words(50) ].join('\n\n'))
            expect(getNewsExcerpt(markdown, 100)).toBe([ words(50), words(50) ].join('\n\n'))
        })

        it('Should stop before a code block', function() {
            const markdown = [ words(20), '```\ncode\n\nmore code\n```', words(200) ].join('\n\n')

            expect(getNewsExcerpt(markdown, 120)).toBe(words(20))
        })

        it('Should give nothing for no content', function() {
            expect(getNewsExcerpt(undefined)).toBe('')
        })
    })
})
