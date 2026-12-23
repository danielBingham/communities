/******************************************************************************
 * Helpers for showing News posts: their dates, how long they take to read,
 * the opening of a long post, and who wrote them.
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
,
    getNameKey,
    findPersonByName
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

    describe('getNameKey()', function() {
        it('Should give names that differ only in capitals, accents or spaces the same key', function() {
            expect(getNameKey('Daniel Bingham')).toBe('daniel bingham')
            expect(getNameKey('  daniel   BINGHAM ')).toBe('daniel bingham')
            expect(getNameKey('Daniel\u00a0Bingham')).toBe('daniel bingham')
            expect(getNameKey('Nathalie Maréchal')).toBe(getNameKey('Nathalie Marechal'))
            // An é written as e and a combining accent.
            expect(getNameKey('Nathalie Mare\u0301chal')).toBe(getNameKey('Nathalie Maréchal'))
        })

        it('Should keep different names apart', function() {
            expect(getNameKey('Daniel Bingham')).not.toBe(getNameKey('Dan Bingham'))
            expect(getNameKey('Nate Johnson')).not.toBe(getNameKey('Nathalie Maréchal'))
        })

        it('Should give anything that isn\'t a name an empty key', function() {
            expect(getNameKey(undefined)).toBe('')
            expect(getNameKey(null)).toBe('')
            expect(getNameKey(42)).toBe('')
            expect(getNameKey('   ')).toBe('')
        })
    })

    describe('findPersonByName()', function() {
        const people = [ { name: 'Daniel Bingham' }, { name: 'Nathalie Maréchal' } ]

        it('Should find the person with the name, however it\'s written', function() {
            expect(findPersonByName(people, 'Daniel Bingham')).toBe(people[0])
            expect(findPersonByName(people, 'daniel bingham ')).toBe(people[0])
            expect(findPersonByName(people, 'Nathalie Marechal')).toBe(people[1])
        })

        it('Should find no one for a name none of them has, or for no name at all', function() {
            expect(findPersonByName(people, 'Dark Mode Tester')).toBeNull()
            expect(findPersonByName(people, '')).toBeNull()
            expect(findPersonByName(people, undefined)).toBeNull()
        })
    })
})
