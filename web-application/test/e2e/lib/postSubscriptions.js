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
 * Subscriptions to posts in the browser: whether a post's menu offers
 * "Subscribe" or "Unsubscribe", and the notifications subscribers get.
 *
 * The get...() functions return a Locator (or, where they say so, a value
 * read from the page) and do nothing to the page; the rest are actions.
 *
 * Subscribing to a post and unsubscribing from it, from its menu, are in
 * posts.js.
 *
 * For subscribing as a test's starting point, without the UI, use
 * test/lib/postSubscriptions.js. The text of the notifications of comments,
 * as the server words it, is in comments.js.
 ******************************************************************************/

const { openPage, getNotifications } = require('./app')
const { waitForPermalinkPage, getPostById, getPostMenuItems } = require('./posts')
const { waitForPageToCatchUp } = require('./wait')

// ============================================================================
// The post's menu
// ============================================================================

/**
 * Open a post the viewer can see on its own page, and wait for its menu to
 * know whether they're subscribed to it.
 *
 * Until it knows, the menu offers "Subscribe", as it does to someone who isn't
 * subscribed. So a test that checks for "Subscribe" on a page it opened some
 * other way could pass before the page has found out.
 *
 * Opening a post that's already open loads the page again.
 *
 * @param {Page} page
 * @param {Object} author The post's author, as loginAs() returns them:
 * `{ session, user, fixture }`.
 * @param {Post} post
 *
 * @returns {Promise<Locator>} The post, as the page shows it.
 */
const openPost = async function(page, author, post) {
    // The viewer's subscription comes with the post, if they have one. If not,
    // the menu asks for it on its own, and the server answers 404. (Caught
    // here, so it doesn't go unhandled when the page never asks; it's still
    // awaited below when it does.)
    const postAnswered = page.waitForResponse((response) => response.request().method() === 'GET'
        && new URL(response.url()).pathname.endsWith(`/post/${post.id}`))
    const subscriptionAnswered = page.waitForResponse((response) => response.request().method() === 'GET'
        && new URL(response.url()).pathname.endsWith(`/post/${post.id}/subscription`))
    subscriptionAnswered.catch(() => {})

    const [ postResponse ] = await Promise.all([
        postAnswered,
        openPage(page, `/${author.user.username}/${post.id}`)
    ])
    if ( ! postResponse.ok() ) {
        throw new Error(`Couldn't open Post(${post.id}): ${postResponse.status()} ${await postResponse.text()}`)
    }

    const { relations } = await postResponse.json()
    const subscriptions = Object.values(relations.postSubscriptions)
    if ( ! subscriptions.some((subscription) => subscription.postId === post.id) ) {
        await waitForPageToCatchUp(page, await subscriptionAnswered)
    }

    await waitForPermalinkPage(page)
    return getPostById(page, post.id)
}

/**
 * Get which of "Subscribe" and "Unsubscribe" `postLocator`'s menu offers, once
 * it's open: [ 'Subscribe' ] to someone who isn't subscribed, and
 * [ 'Unsubscribe' ] to someone who is. A value, read from the page.
 *
 * @param {Locator} postLocator The post, from openPost() or
 * postLib.getPostById().
 *
 * @returns {Promise<string[]>}
 */
const getSubscriptionOptions = async function(postLocator) {
    const optionsLocator = getPostMenuItems(postLocator).filter({ hasText: /^\s*(Subscribe|Unsubscribe)\s*$/ })
    const options = await optionsLocator.allInnerTexts()
    return options.map((option) => option.trim())
}

// ============================================================================
// Notifications
// ============================================================================

/**
 * Get every notification of a comment, of any kind, once the notification
 * menu is open. For checking that a user wasn't told of it at all.
 *
 * Notifications quote a comment's first 20 characters, so a test that uses
 * this comments with a short uniqueText(), which is unique in its first 20:
 * postLib.uniqueText('Hi').
 *
 * @param {Page} page
 * @param {string} comment The comment's content, as it was written.
 *
 * @returns {Locator}
 */
const getNotificationsOfComment = function(page, comment) {
    return getNotifications(page, `"${comment.substring(0, 20)}`)
}

module.exports = {
    openPost: openPost,
    getSubscriptionOptions: getSubscriptionOptions,

    getNotificationsOfComment: getNotificationsOfComment
}
