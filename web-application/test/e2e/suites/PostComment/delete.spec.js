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
 * Delete PostComment: documentation/testing/test-cases/PostComment/delete/
 *
 * Every case but the two run by hand: activity, and a group moderator
 * deleting a comment through the API. The post the comments are on, and the
 * comments each test deletes, are made through the API
 * (../../../lib/posts.js and ../../../lib/postComments.js).
 *
 * Each test is tagged with every suite it's in (see ../../lib/suites.js):
 * all of them 'full-regression', and the Smoke Test's cases 'smoke-test'
 * too.
 ******************************************************************************/

const { describe, it, before, after, afterEach } = require('node:test')
const assert = require('node:assert/strict')

const { loginAs, logout } = require('../../../lib/authentication')
const { createPost, deleteAllPostsForUser } = require('../../../lib/posts')
const { addComment } = require('../../../lib/postComments')
const { clearRelationship } = require('../../../lib/relationships')

const { startBrowser, stopBrowser, openAs, cleanUp } = require('../../lib/browser')
const { checkSuite } = require('../../lib/suites')
const { openPage, getNotifications, openNotifications, waitForNotification } = require('../../lib/app')
const postLib = require('../../lib/posts')
const commentLib = require('../../lib/comments')

describe('Delete PostComment', function() {

    // API sessions, for setting up and cleaning up.
    let user1 = null
    let user2 = null

    // User1's public post, which the tests comment on, made through the API.
    let post = null

    before(async function() {
        await startBrowser()

        user1 = await loginAs('user1')
        user2 = await loginAs('user2')

        // User2 is a stranger to User1, and sees the post because it's
        // public.
        await clearRelationship(user1.session, user1.user.id, user2.session, user2.user.id)

        await deleteAllPostsForUser(user1.session, user1.user.id)
        post = await createPost(user1.session, user1.user.id, {
            visibility: 'public',
            content: postLib.uniqueText('A post to comment on')
        })
    })

    afterEach(async function(t) {
        await cleanUp(t)
        checkSuite(t)
    })

    after(async function() {
        await stopBrowser()

        // Deleting the post deletes its comments.
        if ( user1 ) {
            await deleteAllPostsForUser(user1.session, user1.user.id)
            await logout(user1.session)
        }
        if ( user2 ) await logout(user2.session)
    })

    /**
     * Open `post`, by `author`, on its own page, where its comments show.
     *
     * @param {Page} page
     * @param {Object} author The post's author, as loginAs() returns them:
     * `{ session, user, fixture }`.
     * @param {Post} post
     *
     * @returns {Promise<Locator>} The post, as the page shows it.
     */
    const openPost = async function(page, author, post) {
        await openPage(page, `/${author.fixture.username}/${post.id}`)
        await postLib.waitForPermalinkPage(page)
        const postLocator = postLib.getPostById(page, post.id)
        assert.equal(await postLocator.count(), 1, `Expected the post on its page.`)
        return postLocator
    }

    /**
     * Assert that `postLocator` shows `comment`, saying what it says.
     *
     * @param {Locator} postLocator The post, from openPost().
     * @param {PostComment} comment A comment made through the API.
     *
     * @returns {Promise<void>}
     */
    const assertShowsComment = async function(postLocator, comment) {
        const commentLocator = commentLib.getCommentById(postLocator, comment.id)
        assert.equal(await commentLocator.count(), 1, `Expected the comment on the post.`)
        assert.equal(await commentLib.getCommentContent(commentLocator).innerText(), comment.content)
    }

    /**
     * Assert that `postLocator` doesn't show `comment`.
     *
     * @param {Locator} postLocator The post, from openPost().
     * @param {PostComment} comment A comment made through the API.
     *
     * @returns {Promise<void>}
     */
    const assertCommentGone = async function(postLocator, comment) {
        assert.equal(await commentLib.getCommentById(postLocator, comment.id).count(), 0)
        assert.equal(await postLocator.getByText(comment.content).count(), 0)
    }

    /**
     * Open `commentLocator`'s menu and get what's in it.
     *
     * @param {Locator} commentLocator The comment, from
     * commentLib.getCommentById().
     *
     * @returns {Promise<string[]>} The menu's items: 'Copy Link', 'delete',
     * and so on.
     */
    const getActions = async function(commentLocator) {
        await commentLib.openCommentMenu(commentLocator)
        return (await commentLib.getCommentMenuItems(commentLocator).allInnerTexts()).map((item) => item.trim())
    }

    it('As a user, I can delete my comments.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const comment = await addComment(user2.session, post.id, postLib.uniqueText('A comment to delete'))
        const { page } = await openAs('user2')

        const postLocator = await openPost(page, user1, post)
        await assertShowsComment(postLocator, comment)

        // Delete it: it's gone, and stays gone after a reload.
        await commentLib.deleteComment(commentLib.getCommentById(postLocator, comment.id))
        await assertCommentGone(postLocator, comment)

        await page.reload()
        await postLib.waitForPermalinkPage(page)
        assert.equal(await postLocator.count(), 1, `Expected User1's post still on its page.`)
        await assertCommentGone(postLocator, comment)
    })

    it(`A user cannot delete another user's comment.`, { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const comment = await addComment(user2.session, post.id, postLib.uniqueText(`A comment of User2's`))
        const author = await openAs('user1')
        const commenter = await openAs('user2')

        // User1, whose post it's on, isn't offered "delete" on User2's
        // comment.
        const theirCommentLocator = commentLib.getCommentById(await openPost(author.page, user1, post), comment.id)
        assert.equal(await theirCommentLocator.count(), 1, `Expected User2's comment on User1's post.`)
        const theirActions = await getActions(theirCommentLocator)
        assert.ok(theirActions.includes('Copy Link'), `Expected the menu to open: it has ${JSON.stringify(theirActions)}.`)
        assert.ok( ! theirActions.includes('delete'), `Expected no delete on someone else's comment: ${JSON.stringify(theirActions)}.`)

        // User2 is, on their own.
        const myCommentLocator = commentLib.getCommentById(await openPost(commenter.page, user1, post), comment.id)
        const myActions = await getActions(myCommentLocator)
        assert.ok(myActions.includes('delete'), `Expected delete on one's own comment: ${JSON.stringify(myActions)}.`)
    })

    it(`As a user, I'm asked to confirm before a comment is deleted.`, { tags: [ 'full-regression' ] }, async function() {
        const comment = await addComment(user2.session, post.id, postLib.uniqueText('A comment that stays'))
        const { page } = await openAs('user2')
        const questionLocator = commentLib.getDeleteCommentDialog(page)

        const postLocator = await openPost(page, user1, post)
        const commentLocator = commentLib.getCommentById(postLocator, comment.id)
        await commentLib.chooseCommentAction(commentLocator, 'delete')

        // It asks. Cancel: the comment stays, here and after a reload.
        await questionLocator.waitFor()
        assert.equal(await questionLocator.isVisible(), true, `Expected to be asked whether to delete the comment.`)
        await questionLocator.getByRole('button', { name: 'Cancel', exact: true }).click()
        await questionLocator.waitFor({ state: 'detached' })
        await assertShowsComment(postLocator, comment)

        await page.reload()
        await postLib.waitForPermalinkPage(page)
        await assertShowsComment(postLocator, comment)
    })

    it('As a user mentioned in a deleted comment, I can still view the post from the notification.', { tags: [ 'full-regression' ] }, async function() {
        // The notification quotes the comment's first 20 characters, which
        // the short uniqueText() makes unique to it.
        const comment = await addComment(user2.session, post.id,
            `${postLib.uniqueText('Hi')} @${user1.fixture.username}, this won't last.`)
        const mentioned = await openAs('user1')
        const commenter = await openAs('user2')
        const notificationLocator = getNotifications(mentioned.page, commentLib.mentionNotificationText({
            commenter: user2.fixture.name,
            comment: comment.content,
            postAuthor: user1.fixture.name,
            post: post.content
        }))

        // User1 is notified of the mention.
        await waitForNotification(mentioned.page, notificationLocator)

        // User2 deletes the comment.
        const postLocator = await openPost(commenter.page, user1, post)
        await commentLib.deleteComment(commentLib.getCommentById(postLocator, comment.id))
        await assertCommentGone(postLocator, comment)

        // The notification still takes User1 to the post, which shows, but
        // not the comment.
        await openNotifications(mentioned.page)
        assert.equal(await notificationLocator.count(), 1, `Expected the notification of the deleted comment.`)
        await notificationLocator.click()
        await mentioned.page.waitForURL((url) => url.pathname === `/${user1.fixture.username}/${post.id}`)
        await postLib.waitForPermalinkPage(mentioned.page)

        const mentionedPostLocator = postLib.getPostById(mentioned.page, post.id)
        assert.equal(await mentionedPostLocator.count(), 1, `Expected the notification to show the post.`)
        assert.equal(await postLib.getPostContent(mentionedPostLocator).innerText(), post.content)
        await assertCommentGone(mentionedPostLocator, comment)
    })
})
