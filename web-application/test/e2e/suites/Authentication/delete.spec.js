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
 * Delete Authentication: documentation/testing/test-cases/Authentication/delete/
 *
 * Logging out, from the account menu. The app only offers that to someone
 * who's logged in, so logging out without having logged in is left to the
 * integration tests.
 *
 * Each test ends its session, so each opens its windows with fresh ones.
 *
 * Each test is tagged with every suite it's in (see ../../lib/suites.js):
 * all of them 'full-regression', and the Smoke Test's cases 'smoke-test'
 * too.
 ******************************************************************************/

const { describe, it, before, after, afterEach } = require('node:test')
const assert = require('node:assert/strict')

const { createSuiteUsers, deleteSuiteUsers } = require('../../../lib/testUsers')

const { startBrowser, stopBrowser, openAs, cleanUp } = require('../../lib/browser')
const { checkSuite } = require('../../lib/suites')
const {
    openPage, getAccountMenuButton, followHeaderLink, logOut, logIn, getLogInForm, getErrorDialog
} = require('../../lib/app')
const postLib = require('../../lib/posts')

// What the create post link says when there's no draft.
const NO_DRAFT = 'Write a new post to your feed...'

describe('Delete Authentication', function() {

    before(async function() {
        await startBrowser()
        await createSuiteUsers({ 'user1': { name: 'Test User1' } })
    })

    afterEach(async function(t) {
        await cleanUp(t)
        checkSuite(t)
    })

    after(async function() {
        await stopBrowser()
        await deleteSuiteUsers()
    })

    it('As a user, I can log out.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const { page, fixture } = await openAs('user1', { fresh: true })
        const draft = postLib.uniqueText('A draft to log out on')

        // Leave a draft: it's on the create post link.
        await openPage(page, '/')
        await postLib.openPostForm(page)
        await postLib.getPostFormTextbox(page).fill(draft)
        await followHeaderLink(page, 'Feeds')
        await postLib.waitForPostList(page)
        assert.equal(await postLib.getCreatePostLink(page).innerText(), draft)

        // Logged out, on the root page...
        await logOut(page)
        assert.equal(new URL(page.url()).pathname, '/')
        assert.equal(await getAccountMenuButton(page).count(), 0, `Expected to be logged out.`)

        // ...and a page that needs a user asks for one.
        await page.goto('/friends')
        await getLogInForm(page).waitFor()
        assert.equal(await getAccountMenuButton(page).count(), 0, `Expected to be logged out.`)

        // Logged in again, the draft is gone, from the create post link and
        // the form.
        await logIn(page, fixture)
        await openPage(page, '/')
        await postLib.waitForPostList(page)
        assert.equal(await postLib.getCreatePostLink(page).innerText(), NO_DRAFT)
        await postLib.openPostForm(page)
        assert.equal(await postLib.getPostFormTextbox(page).inputValue(), '')
    })

    it('As a user, actions in a stale tab are rejected after I have logged out and back in.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const { page: tabA, context, fixture } = await openAs('user1', { fresh: true })
        await openPage(tabA, '/')

        // Tab B has a post ready to go.
        const text = postLib.uniqueText('From a stale tab')
        const tabB = await context.newPage()
        await openPage(tabB, '/')
        await postLib.openPostForm(tabB)
        await postLib.getPostFormTextbox(tabB).fill(text)

        // Tab B has only just opened, and may have more to tell the server: its
        // logs, say, or the device it's on. Between Tab A's log out and log in,
        // the server would answer that there's no session, and Tab B would
        // leave the form for the home page. So its requests wait until then.
        let letGo = null
        const loggedBackIn = new Promise((resolve) => { letGo = resolve })
        await tabB.route('**/*', async (route) => {
            await loggedBackIn
            await route.fallback()
        })

        await logOut(tabA)
        await logIn(tabA, fixture)
        letGo()

        // Tab B still has the form, from the old session, and posting from it
        // fails.
        assert.equal(await postLib.getPostFormTextbox(tabB).inputValue(), text)
        await tabB.getByRole('button', { name: 'Post', exact: true }).click()
        const errorLocator = getErrorDialog(tabB, 'Attempt to post')
        await errorLocator.waitFor()
        assert.match(await errorLocator.innerText(), /refresh the page and try again/)
        assert.equal(new URL(tabB.url()).pathname, '/create', `Expected the post form to stay open.`)

        // Nothing was posted.
        await openPage(tabA, `/${fixture.username}`)
        await postLib.waitForPostList(tabA)
        assert.equal(await postLib.getPostByText(tabA, text).count(), 0, `Expected the post not to have been made.`)
    })
})
