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
 * Read PostComment: documentation/testing/test-cases/PostComment/read.md
 *
 * Every case. What each case starts from (the post, the comments on it, a
 * change of who can see the post, a block) is set up through the API; what
 * each user then sees, on the post's page and in their notifications, is
 * checked in the browser.
 *
 * Each test is tagged with every suite it's in (see ../../lib/suites.js):
 * all of them 'full-regression', and the Smoke Test's cases 'smoke-test'
 * too.
 ******************************************************************************/

const { describe, it, before, after, afterEach } = require('node:test')
const assert = require('node:assert/strict')

const { loginAs, logout } = require('../../../lib/authentication')
const { createPost, patchPost, deleteAllPostsForUser } = require('../../../lib/posts')
const { addComment } = require('../../../lib/postComments')
const { makeFriends, blockUser, clearRelationship, clearRelationships } = require('../../../lib/relationships')

const config = require('../../lib/config')
const { startBrowser, stopBrowser, openAs, cleanUp } = require('../../lib/browser')
const { checkSuite } = require('../../lib/suites')
const { openPage, getNotifications, openNotifications, waitForNotification } = require('../../lib/app')
const postLib = require('../../lib/posts')
const commentLib = require('../../lib/comments')
const { eventually } = require('../../lib/wait')

describe('Read PostComment', function() {

    // API sessions, for setting up and cleaning up.
    let user1 = null
    let user2 = null
    let user3 = null

    before(async function() {
        await startBrowser()

        user1 = await loginAs('user1')
        user2 = await loginAs('user2')
        user3 = await loginAs('user3')

        // User2 is User1's friend, and User3 is User2's friend, but not
        // User1's.
        await clearRelationships([ user1, user2, user3 ])
        await makeFriends(user1.session, user1.user.id, user2.session, user2.user.id)
        await makeFriends(user2.session, user2.user.id, user3.session, user3.user.id)

        await deleteAllPostsForUser(user1.session, user1.user.id)
    })

    afterEach(async function(t) {
        await cleanUp(t)
        checkSuite(t)
    })

    after(async function() {
        await stopBrowser()

        // Deleting the posts deletes their comments.
        if ( user1 ) {
            await deleteAllPostsForUser(user1.session, user1.user.id)
            await clearRelationships([ user1, user2, user3 ])
            await logout(user1.session)
        }
        if ( user2 ) await logout(user2.session)
        if ( user3 ) await logout(user3.session)
    })

    /**
     * Make a post of `author`'s, through the API, for the test to comment on.
     *
     * @param {Object} author Who to post as, as loginAs() returns them:
     * `{ session, user, fixture }`.
     * @param {string} visibility 'public' or 'private'.
     * @param {string} label What the post says, made unique with
     * postLib.uniqueText().
     *
     * @returns {Promise<Post>}
     */
    const createPostBy = async function(author, visibility, label) {
        return await createPost(author.session, author.user.id, {
            visibility: visibility,
            content: postLib.uniqueText(label)
        })
    }

    /**
     * The path to `post`, by `author`: its own page.
     *
     * @param {Object} author The post's author, as loginAs() returns them:
     * `{ session, user, fixture }`.
     * @param {Post} post
     *
     * @returns {string}
     */
    const permalinkOf = (author, post) => `/${author.fixture.username}/${post.id}`

    /**
     * The direct link to `comment` on `post`, by `author`: the post's
     * permalink, to the comment's anchor.
     *
     * @param {Object} author The post's author, as loginAs() returns them:
     * `{ session, user, fixture }`.
     * @param {Post} post
     * @param {PostComment} comment
     *
     * @returns {string}
     */
    const commentLinkOf = (author, post, comment) => `${permalinkOf(author, post)}#comment-${comment.id}`

    /**
     * Open `path`, a page of `post`'s: its permalink, or a link to a comment
     * on it.
     *
     * @param {Page} page
     * @param {Post} post
     * @param {string} path Where to go, from permalinkOf() or
     * commentLinkOf(), or a link copied from the page.
     *
     * @returns {Promise<Locator>} The post as the page shows it, which finds
     * nothing if the page doesn't.
     */
    const openPostAt = async function(page, post, path) {
        await openPage(page, path)
        await postLib.waitForPermalinkPage(page)
        return postLib.getPostById(page, post.id)
    }

    /**
     * Open `post`, by `author`, on its own page, where its comments show.
     *
     * @param {Page} page
     * @param {Object} author The post's author, as loginAs() returns them:
     * `{ session, user, fixture }`.
     * @param {Post} post
     *
     * @returns {Promise<Locator>} The post as the page shows it, which finds
     * nothing if the page doesn't.
     */
    const openPost = async function(page, author, post) {
        return await openPostAt(page, post, permalinkOf(author, post))
    }

    /**
     * Assert that `postLocator` shows `comment`, saying what it says.
     *
     * @param {Locator} postLocator The post, from openPost().
     * @param {PostComment} comment A comment made through the API.
     * @param {string} [content] What the comment should read, if that's
     * different from how it was written, as a comment with a mention is once
     * the mentioned user's name has loaded. Its content, by default.
     *
     * @returns {Promise<void>}
     */
    const assertShowsComment = async function(postLocator, comment, content = comment.content) {
        const commentLocator = commentLib.getCommentById(postLocator, comment.id)
        assert.equal(await commentLocator.count(), 1, `Expected the comment "${comment.content}" to show.`)
        await eventually(async () => assert.equal(await commentLib.getCommentContent(commentLocator).innerText(), content))
    }

    /**
     * Assert that `postLocator` doesn't show `comment`.
     *
     * @param {Locator} postLocator The post, from openPost().
     * @param {PostComment} comment A comment made through the API.
     *
     * @returns {Promise<void>}
     */
    const assertHidesComment = async function(postLocator, comment) {
        assert.equal(await commentLib.getCommentById(postLocator, comment.id).count(), 0, `Expected the comment "${comment.content}" not to show.`)
        assert.equal(await postLocator.page().getByText(comment.content).count(), 0)
    }

    /**
     * Assert that the page a link to `comment` opened shows it, highlighted,
     * as a comment that's been linked to is.
     *
     * @param {Locator} postLocator The post, from openPost().
     * @param {PostComment} comment A comment made through the API.
     * @param {string} [content] What the comment should read, as for
     * assertShowsComment().
     *
     * @returns {Promise<void>}
     */
    const assertLinkedComment = async function(postLocator, comment, content = comment.content) {
        await assertShowsComment(postLocator, comment, content)
        const classes = (await commentLib.getCommentById(postLocator, comment.id).getAttribute('class')).split(/\s+/)
        assert.ok(classes.includes('highlight'), `Expected the linked comment to be highlighted: its classes are ${JSON.stringify(classes)}.`)
    }

    /**
     * Assert that `page` shows the 404 on `post`'s permalink, and nothing of
     * it or `comment`.
     *
     * @param {Page} page
     * @param {Post} post
     * @param {PostComment} comment A comment on `post`.
     *
     * @returns {Promise<void>}
     */
    const assertNotFound = async function(page, post, comment) {
        assert.equal(await postLib.getPostNotFoundError(page).isVisible(), true, `Expected the 404 on the post's permalink.`)
        assert.equal(await postLib.getPostById(page, post.id).count(), 0)
        assert.equal(await page.getByText(post.content).count(), 0)
        assert.equal(await page.getByText(comment.content).count(), 0)
    }

    /**
     * Get the notifications that quote `comment`, once the notification menu
     * is open. Any notification about it starts its quote with the comment's
     * first 20 characters, which the tests make unique by starting their
     * comments with a short uniqueText().
     *
     * @param {Page} page
     * @param {PostComment} comment
     *
     * @returns {Locator}
     */
    const getNotificationsAbout = function(page, comment) {
        return getNotifications(page, `"${comment.content.substring(0, 20)}`)
    }

    /**
     * Wait for the author of `post` to be notified of `comment`. The worker
     * sends all the notifications of a comment together, the post author's
     * first: once the author has theirs, the others are sent, or won't be.
     *
     * @param {Page} page A window of the post's author.
     * @param {Post} post
     * @param {PostComment} comment A comment on `post`.
     * @param {Object} commenter Who made the comment, as loginAs() returns
     * them: `{ session, user, fixture }`.
     *
     * @returns {Promise<void>}
     */
    const waitForAuthorNotified = async function(page, post, comment, commenter) {
        await waitForNotification(page, getNotifications(page, commentLib.authorNotificationText({
            commenter: commenter.fixture.name,
            comment: comment.content,
            post: post.content
        })))
    }

    it('As a user, comments on public posts are always viewable.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const post = await createPostBy(user1, 'public', 'A public post')
        const comment = await addComment(user2.session, post.id, postLib.uniqueText(`User2's comment`))
        const { page } = await openAs('user3')

        // User3, who isn't User1's friend, follows the link to the comment:
        // the post shows, with the comment.
        const postLocator = await openPostAt(page, post, commentLinkOf(user1, post, comment))
        assert.equal(await postLocator.count(), 1, `Expected the public post to show.`)
        assert.equal(await postLib.getPostContent(postLocator).innerText(), post.content)
        await assertLinkedComment(postLocator, comment)
    })

    it(`As a user, comments on private posts are only visible to the post author's friends.`, { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const post = await createPostBy(user1, 'private', 'A private post')
        const comment = await addComment(user2.session, post.id, postLib.uniqueText(`User2's comment`))
        const friend = await openAs('user2')
        const stranger = await openAs('user3')

        // User2, User1's friend, sees it.
        await assertLinkedComment(await openPostAt(friend.page, post, commentLinkOf(user1, post, comment)), comment)

        // User3, who isn't, gets the 404, and nothing of the post or the
        // comment.
        await openPostAt(stranger.page, post, commentLinkOf(user1, post, comment))
        await assertNotFound(stranger.page, post, comment)
    })

    it(`As a user, I lose visibility of comments when a post's visibility changes to private.`, { tags: [ 'full-regression' ] }, async function() {
        const post = await createPostBy(user1, 'public', 'A post going private')
        const author = await openAs('user1')
        const stranger = await openAs('user3')

        // User3 comments while it's public, which subscribes them to it.
        await addComment(user3.session, post.id, `${postLib.uniqueText('Hi')}, from User3.`)

        // While it's public, User3 is notified of User2's comments. This
        // shows they're subscribed, so that what follows is because the post
        // went private.
        const before = await addComment(user2.session, post.id, `${postLib.uniqueText('Hi')}, while it's public.`)
        await waitForNotification(stranger.page, getNotifications(stranger.page, commentLib.subscriberNotificationText({
            commenter: user2.fixture.name,
            comment: before.content,
            post: post.content
        })))

        // User1 makes it private, and User2 comments again.
        const response = await patchPost(user1.session, post.id, { id: post.id, visibility: 'private' })
        assert.equal(response.ok, true, `Couldn't make the post private: ${response.status}`)
        const after = await addComment(user2.session, post.id, `${postLib.uniqueText('Hi')}, now it's private.`)
        await waitForAuthorNotified(author.page, post, after, user2)

        // User3 isn't notified of that comment...
        await openNotifications(stranger.page)
        assert.equal(await getNotificationsAbout(stranger.page, before).count(), 1, `Expected the notification of the comment made while the post was public.`)
        assert.equal(await getNotificationsAbout(stranger.page, after).count(), 0, `Expected no notification of the comment made once the post was private.`)

        // ... and can't follow a link to it.
        await openPostAt(stranger.page, post, commentLinkOf(user1, post, after))
        await assertNotFound(stranger.page, post, after)
    })

    it('As a user, I can copy a link to a comment.', { tags: [ 'full-regression' ] }, async function() {
        const post = await createPostBy(user1, 'public', 'A post with a comment to share')
        const comment = await addComment(user2.session, post.id, postLib.uniqueText('A comment worth a link'))
        const commenter = await openAs('user2')
        const reader = await openAs('user3')

        // Let the page use the clipboard, as a person's browser does once
        // they've allowed it. (These are Chromium's names for it.)
        await commenter.context.grantPermissions([ 'clipboard-read', 'clipboard-write' ])

        const postLocator = await openPost(commenter.page, user1, post)
        await commentLib.chooseCommentAction(commentLib.getCommentById(postLocator, comment.id), 'Copy Link')

        // It says so, and the link to the comment is on the clipboard.
        const copiedLocator = commenter.page.getByRole('alert').filter({ hasText: 'Link copied.' })
        await copiedLocator.waitFor()
        assert.equal(await copiedLocator.innerText(), 'Link copied.')
        const link = await commenter.page.evaluate(() => navigator.clipboard.readText())
        assert.equal(link, new URL(commentLinkOf(user1, post, comment), config.BASE_URL).href)

        // User3 opens it: the post, with the comment highlighted.
        const openedPostLocator = await openPostAt(reader.page, post, link)
        assert.equal(await openedPostLocator.count(), 1, `Expected the copied link to open the post.`)
        await assertLinkedComment(openedPostLocator, comment)
    })

    it(`As a user, a post's comments are folded away in the feed until I show them.`, { tags: [ 'full-regression' ] }, async function() {
        const post = await createPostBy(user1, 'private', 'A post with comments to fold')
        const first = await addComment(user2.session, post.id, postLib.uniqueText('The first comment'))
        const second = await addComment(user2.session, post.id, postLib.uniqueText('The second comment'))
        const { page } = await openAs('user1')
        const postLocator = postLib.getPostById(page, post.id)
        const showLinkLocator = commentLib.getShowCommentsLink(postLocator)
        const hideLinkLocator = commentLib.getHideCommentsLink(postLocator)

        // In the feed, the post offers to show its two comments, and doesn't.
        await openPage(page, '/')
        await postLib.waitForPostList(page)
        assert.equal(await postLocator.count(), 1, `Expected the post in User1's feed.`)
        assert.equal(await showLinkLocator.count(), 1, `Expected a link to show the comments.`)
        assert.equal(await showLinkLocator.innerText(), 'Show 2 comments.')
        assert.equal(await commentLib.getComments(postLocator).count(), 0)

        // Show them: both, in the order they were made.
        await showLinkLocator.click()
        await hideLinkLocator.waitFor()
        assert.equal(await hideLinkLocator.innerText(), 'Hide 2 comments.')
        assert.deepEqual(await commentLib.getCommentIds(postLocator), [ first.id, second.id ])
        await assertShowsComment(postLocator, first)
        await assertShowsComment(postLocator, second)

        // Hide them again.
        await hideLinkLocator.click()
        await showLinkLocator.waitFor()
        assert.equal(await commentLib.getComments(postLocator).count(), 0)

        // On the post's own page, they show without asking.
        await openPost(page, user1, post)
        assert.deepEqual(await commentLib.getCommentIds(postLocator), [ first.id, second.id ])
        assert.equal(await showLinkLocator.count(), 0)
        assert.equal(await hideLinkLocator.innerText(), 'Hide 2 comments.')
    })

    it(`As a user, I don't see the comments of users I've blocked, or who have blocked me.`, { tags: [ 'full-regression' ] }, async function() {
        const post = await createPostBy(user1, 'public', 'A post with a block under it')
        const fromUser2 = await addComment(user2.session, post.id, postLib.uniqueText(`User2's comment`))
        const fromUser3 = await addComment(user3.session, post.id, postLib.uniqueText(`User3's comment`))

        // User3 blocks User2. The block replaces their friendship, which is
        // put back afterwards for the tests that follow.
        await blockUser(user3.session, user3.user.id, user2.user.id)
        try {
            const author = await openAs('user1')
            const blocker = await openAs('user3')
            const blocked = await openAs('user2')

            // User3 sees their own comment, and not User2's.
            const blockersPostLocator = await openPost(blocker.page, user1, post)
            await assertShowsComment(blockersPostLocator, fromUser3)
            await assertHidesComment(blockersPostLocator, fromUser2)

            // User2 sees their own, and not User3's.
            const blockedPostLocator = await openPost(blocked.page, user1, post)
            await assertShowsComment(blockedPostLocator, fromUser2)
            await assertHidesComment(blockedPostLocator, fromUser3)

            // User1 sees both.
            const authorsPostLocator = await openPost(author.page, user1, post)
            assert.deepEqual(await commentLib.getCommentIds(authorsPostLocator), [ fromUser2.id, fromUser3.id ])
            await assertShowsComment(authorsPostLocator, fromUser2)
            await assertShowsComment(authorsPostLocator, fromUser3)
        } finally {
            await clearRelationship(user2.session, user2.user.id, user3.session, user3.user.id)
            await makeFriends(user2.session, user2.user.id, user3.session, user3.user.id)
        }
    })

    describe('Mentions', function() {

        it('As a user, I am notified when mentioned on a post I can see.', { tags: [ 'full-regression' ] }, async function() {
            const post = await createPostBy(user1, 'public', 'A public post')
            const comment = await addComment(user2.session, post.id,
                `${postLib.uniqueText('Hi')} @${user3.fixture.username}, look at this.`)
            const { page } = await openAs('user3')
            const notificationLocator = getNotifications(page, commentLib.mentionNotificationText({
                commenter: user2.fixture.name,
                comment: comment.content,
                postAuthor: user1.fixture.name,
                post: post.content
            }))

            // User3 is notified.
            await waitForNotification(page, notificationLocator)
            assert.equal(await notificationLocator.count(), 1, `Expected one notification of the mention.`)

            // It links to the comment, which shows, highlighted.
            await notificationLocator.click()
            await page.waitForURL((url) => url.pathname === permalinkOf(user1, post) && url.hash === `#comment-${comment.id}`)
            await postLib.waitForPermalinkPage(page)
            const postLocator = postLib.getPostById(page, post.id)
            assert.equal(await postLocator.count(), 1, `Expected the notification to open the post.`)
            await assertLinkedComment(postLocator, comment, comment.content.replace(`@${user3.fixture.username}`, `@${user3.fixture.name}`))
        })

        it('As a user, I am not notified when mentioned on a post I cannot see.', { tags: [ 'full-regression' ] }, async function() {
            const post = await createPostBy(user1, 'private', 'A private post')
            const comment = await addComment(user2.session, post.id,
                `${postLib.uniqueText('Hi')} @${user3.fixture.username}, you can't see this.`)
            const author = await openAs('user1')
            const mentioned = await openAs('user3')

            // Once User1 has been notified of the comment, User3 would have
            // been too.
            await waitForAuthorNotified(author.page, post, comment, user2)

            // User3 isn't notified...
            await openNotifications(mentioned.page)
            assert.equal(await getNotificationsAbout(mentioned.page, comment).count(), 0, `Expected no notification of the mention.`)

            // ... and can't follow a link to the comment.
            await openPostAt(mentioned.page, post, commentLinkOf(user1, post, comment))
            await assertNotFound(mentioned.page, post, comment)
        })
    })
})
