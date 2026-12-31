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
 * Read Page: documentation/testing/test-cases/Page/read/
 *
 * Only the cases for links to part of a page so far. The integration tests
 * cover the pages' link previews (PageController), and the rest are still run
 * by hand.
 *
 * Each test is tagged with every suite it's in (see ../../lib/suites.js):
 * all of them 'full-regression', and the Smoke Test's cases 'smoke-test'
 * too.
 ******************************************************************************/

const { describe, it, before, after, afterEach } = require('node:test')
const assert = require('node:assert/strict')

const { loginAs } = require('../../../lib/authentication')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../lib/testUsers')
const { createPost } = require('../../../lib/posts')

const config = require('../../lib/config')
const { startBrowser, stopBrowser, openAs, openLoggedOut, cleanUp } = require('../../lib/browser')
const { checkSuite } = require('../../lib/suites')
const { openPage } = require('../../lib/app')
const postLib = require('../../lib/posts')
const { eventually, waitForPageToCatchUp } = require('../../lib/wait')

describe('Read Page', function() {

    // An API session, for setting up and cleaning up.
    let user1 = null

    before(async function() {
        await startBrowser()

        await createSuiteUsers({
            'user1': { name: 'Test User1' }
        })

        user1 = await loginAs('user1')
    })

    afterEach(async function(t) {
        await cleanUp(t)
        checkSuite(t)
    })

    after(async function() {
        await stopBrowser()
        await deleteSuiteUsers()
    })

    /**
     * Get the heading a page opens with, by its text.
     *
     * @param {Page} page
     * @param {string} name What it says.
     *
     * @returns {Locator}
     */
    const getPageHeading = function(page, name) {
        return page.getByRole('heading', { level: 1, name: name })
    }

    /**
     * Get the part of the page with the id a link's hash names. Found by id,
     * since that's what the link points to.
     *
     * @param {Page} page
     * @param {string} id
     *
     * @returns {Locator}
     */
    const getPagePart = function(page, id) {
        return page.locator(`[id="${id}"]`)
    }

    /**
     * Assert that the page is scrolled to `partLocator`: its top is within
     * the window.
     *
     * @param {Page} page
     * @param {Locator} partLocator From getPagePart().
     *
     * @returns {Promise<void>}
     */
    const assertScrolledTo = async function(page, partLocator) {
        const { y } = await partLocator.boundingBox()
        const { height } = page.viewportSize()
        assert.ok(y >= -1 && y < height, `Expected the page to be scrolled to the part the link points to, but its top is at ${y}.`)
        assert.ok(await page.evaluate(() => window.scrollY) > 0, `Expected the page to have scrolled.`)
    }

    it('As anyone, a link to part of a page shows the page, whatever is after its #.', { tags: [ 'full-regression' ] }, async function() {
        const { page } = await openLoggedOut()

        // Links whose # part isn't the id of anything, and couldn't be: one
        // that starts with a number, one with something added to its end, and
        // one with an escape that can't be read.
        for (const [ path, heading ] of [
            [ '/about#1', /Here's why/ ],
            [ '/about/team#daniel-bingham?utm_source=newsletter', /./ ],
            [ '/about/faq#100%', /Questions\?/ ]
        ]) {
            const response = await page.goto(path)
            await getPageHeading(page, heading).waitFor()
            await waitForPageToCatchUp(page, response)
            assert.equal(await getPageHeading(page, heading).count(), 1, `Expected ${path} to show its page.`)
            assert.equal(await page.evaluate(() => window.scrollY), 0, `Expected ${path} to show its page from the top.`)
        }

        // The page still works: a link to a question opens it, and goes to it.
        await page.goto('/about/faq#how-is-it-funded')
        const questionLocator = getPagePart(page, 'how-is-it-funded')
        await eventually(async () => {
            assert.equal(await getPagePart(page, 'how-is-it-funded-answer').isVisible(), true, `Expected the question to be open.`)
            await assertScrolledTo(page, questionLocator)
        })
    })

    it('As a user, I can follow a link in a post to part of a page, whatever is after its #.', { tags: [ 'full-regression' ] }, async function() {
        const link = new URL('/about#1', config.BASE_URL).href
        const post = await createPost(user1.session, user1.user.id, {
            visibility: 'public',
            content: `${postLib.uniqueText('A post with a link')} ${link}`
        })

        const { page } = await openAs('user1')
        await openPage(page, `/${user1.fixture.username}/${post.id}`)
        await postLib.waitForPermalinkPage(page)
        await postLib.getPostContent(postLib.getPostById(page, post.id)).getByRole('link', { name: link }).click()
        await page.waitForURL('**/about#1')

        // The page shows, and the app still works: the About menu's links go
        // where they say.
        await getPageHeading(page, /Here's why/).waitFor()
        await page.getByRole('navigation', { name: 'About', exact: true }).getByRole('link', { name: 'FAQ', exact: true }).click()
        await getPageHeading(page, /Questions\?/).waitFor()
        assert.equal(new URL(page.url()).pathname, '/about/faq')
    })
})
