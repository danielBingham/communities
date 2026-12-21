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

/******************************************************************************
 * Helpers for showing News posts: their dates, how long they take to read,
 * the opening of a long post, for the News page, and who wrote them.
 *
 * A post's date is stored as MM/DD/YYYY, and its content as Markdown.
 ******************************************************************************/

const SHORT_MONTHS = [ 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec' ]
const LONG_MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
]

/**
 * How many words a minute a reader gets through, for the reading time.
 */
export const WORDS_PER_MINUTE = 230

/**
 * Posts longer than this many words show only their opening on the News
 * page, with a link to read the rest.
 */
export const LONG_POST_WORDS = 450

/**
 * About how many words the opening of a long post has.
 */
export const EXCERPT_WORDS = 120

/**
 * Read a post's date, which is stored as MM/DD/YYYY.  The parts are read
 * directly, rather than through Date, so the date can't shift with the
 * reader's time zone.
 *
 * @param {string} date The post's date, as MM/DD/YYYY.
 *
 * @returns {{ year: number, month: number, day: number }|null} The date's
 * parts, with the month counting from 1, or null if it isn't in that format.
 */
export const parseNewsDate = function(date) {
    const match = typeof date === 'string' ? date.match(/^(\d{2})\/(\d{2})\/(\d{4})$/) : null
    if ( match === null ) {
        return null
    }

    const month = parseInt(match[1], 10)
    const day = parseInt(match[2], 10)
    if ( month < 1 || month > 12 || day < 1 || day > 31 ) {
        return null
    }

    return { year: parseInt(match[3], 10), month: month, day: day }
}

/**
 * Format a post's date: "Sep 29, 2026", or in full, "September 29, 2026".
 *
 * @param {string} date The post's date, as MM/DD/YYYY.
 * @param {string} [style='short'] 'short' or 'long'.
 *
 * @returns {string} The formatted date, or `date` as it is if it isn't in
 * that format.
 */
export const formatNewsDate = function(date, style) {
    const parts = parseNewsDate(date)
    if ( parts === null ) {
        return date
    }

    const months = style === 'long' ? LONG_MONTHS : SHORT_MONTHS
    return `${months[parts.month - 1]} ${parts.day}, ${parts.year}`
}

/**
 * Get a post's date in the form a `<time>` element's `dateTime` takes:
 * YYYY-MM-DD.
 *
 * @param {string} date The post's date, as MM/DD/YYYY.
 *
 * @returns {string|undefined} The date, or undefined if it isn't in that
 * format.
 */
export const getNewsDateTime = function(date) {
    const parts = parseNewsDate(date)
    if ( parts === null ) {
        return undefined
    }

    const pad = (number) => String(number).padStart(2, '0')
    return `${parts.year}-${pad(parts.month)}-${pad(parts.day)}`
}

/**
 * Get the words of some Markdown, without its link addresses and syntax.
 *
 * @param {string} markdown The Markdown.
 *
 * @returns {string[]} Its words.
 */
export const getMarkdownWords = function(markdown) {
    if ( typeof markdown !== 'string' ) {
        return []
    }

    const text = markdown
        // Images and links: keep their text, drop where they point.
        .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
        // Raw links.
        .replace(/<(https?:[^>]+)>/g, ' ')
        // Markdown's syntax.
        .replace(/[#>*_`~|]/g, ' ')
        .replace(/^\s*[-+]\s+/gm, ' ')
        .replace(/^\s*\d+\.\s+/gm, ' ')

    return text.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word))
}

/**
 * Get about how many minutes a post takes to read.
 *
 * @param {string} markdown The post's content.
 *
 * @returns {number} The minutes, at least 1.
 */
export const getReadingMinutes = function(markdown) {
    return Math.max(1, Math.round(getMarkdownWords(markdown).length / WORDS_PER_MINUTE))
}

/**
 * Whether a post is long enough that the News page shows only its opening.
 *
 * @param {string} markdown The post's content.
 *
 * @returns {boolean}
 */
export const isLongNewsPost = function(markdown) {
    return getMarkdownWords(markdown).length > LONG_POST_WORDS
}

/**
 * Get the opening of a post: its first blocks (paragraphs, headings, lists),
 * until they come to about `words` words.  It stops before a code block, so
 * it can't cut one in half.
 *
 * @param {string} markdown The post's content.
 * @param {number} [words=EXCERPT_WORDS] About how many words to take.
 *
 * @returns {string} The opening, in Markdown.
 */
export const getNewsExcerpt = function(markdown, words) {
    const limit = words ? words : EXCERPT_WORDS
    if ( typeof markdown !== 'string' ) {
        return ''
    }

    const blocks = markdown.trim().split(/\n\s*\n/)
    const excerpt = []
    let count = 0
    for (const block of blocks) {
        if ( /^\s*(```|~~~)/.test(block) ) {
            break
        }
        excerpt.push(block)
        count += getMarkdownWords(block).length
        if ( count >= limit ) {
            break
        }
    }

    return excerpt.join('\n\n')
}

/**
 * A name, reduced to what tells it apart from other names: without capitals,
 * accents or extra spaces.  "daniel  bingham" has the same key as "Daniel
 * Bingham", and "Nathalie Marechal" the same as "Nathalie Maréchal".
 *
 * @param {string} name The name.
 *
 * @return {string} Its key, or '' for anything that isn't a name.
 */
export const getNameKey = function(name) {
    if ( typeof name !== 'string' ) {
        return ''
    }

    return name.normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
        .replace(/\s+/g, ' ').trim().toLowerCase()
}

/**
 * The one of `people` named `name`, matching names by getNameKey(), so a
 * name written a little differently still finds its person.
 *
 * @param {Object[]} people People, each with a `name`.
 * @param {string} name The name to find.
 *
 * @return {Object|null} The person, or null if none of them has that name.
 */
export const findPersonByName = function(people, name) {
    const key = getNameKey(name)
    if ( key === '' ) {
        return null
    }

    return people.find((person) => getNameKey(person.name) === key) ?? null
}
