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

const config = require('./config')

/**
 * Retry `check` until it stops throwing, and return what it returns. If it's
 * still throwing after `timeout` milliseconds, throw its last error.
 *
 * The page changes on its own time, so an assertion about it (node:assert,
 * which doesn't wait) goes in here:
 *
 *     await eventually(async () => assert.equal(await textbox.inputValue(), draft))
 *
 * To wait for an element to appear or go, use Playwright's
 * `locator.waitFor({ state })` instead.
 */
const eventually = async function(check, { timeout = config.TIMEOUT, interval = 100 } = {}) {
    const deadline = Date.now() + timeout
    for (;;) {
        try {
            return await check()
        } catch (error) {
            if ( Date.now() >= deadline ) {
                throw error
            }
        }
        await new Promise((resolve) => setTimeout(resolve, interval))
    }
}

/**
 * Check that the lists on the page (of members, friends, users) have loaded,
 * and throw if one hasn't. For eventually(), before anything read from the
 * list.
 *
 * While one of these lists loads, its header counts '0 Members', as it does
 * for an empty list, so the header doesn't say whether it has loaded. The
 * spinner it shows where its entries go does. By class, since a list has no
 * role.
 *
 * @param {Page} page
 *
 * @returns {Promise<void>}
 */
const checkListsLoaded = async function(page) {
    if ( await page.locator('.list').getByRole('status', { name: 'Loading', exact: true }).count() > 0 ) {
        throw new Error(`The list is still loading.`)
    }
}

/**
 * Wait for `page` to have taken in `response`, and shown what came of it.
 *
 * Playwright's page.waitForResponse() is done when the server answers, before
 * the app has read the answer and drawn the page again, and on a busy machine
 * that takes a while. So a helper that waits for a request, with nothing on
 * the page to wait for after it that says it's done, waits for this too.
 * Otherwise what the test reads next could be the page from before.
 *
 * @param {Page} page
 * @param {Response} response
 *
 * @returns {Promise<void>}
 */
const waitForPageToCatchUp = async function(page, response) {
    await response.finished()

    // Runs in the page: done once it has nothing left to do. WebKit has no
    // requestIdleCallback().
    const whenIdle = function() {
        return new Promise((resolve) => {
            if ( 'requestIdleCallback' in window ) {
                window.requestIdleCallback(resolve, { timeout: 1000 })
            } else {
                setTimeout(resolve, 50)
            }
        })
    }

    try {
        await page.evaluate(whenIdle)
    } catch (error) {
        // The answer sent the page somewhere else, so there's nothing to
        // catch up with here: whoever expects that waits for the new page.
    }
}

module.exports = {
    eventually: eventually,
    waitForPageToCatchUp: waitForPageToCatchUp,
    checkListsLoaded: checkListsLoaded
}
