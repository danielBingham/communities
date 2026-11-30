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
 * Create PostComment: documentation/testing/test-cases/PostComment/create/
 *
 * Every case but those run by hand (the requests to the API, and empty
 * comments), and only part of the one about replying in a long thread:
 * it's tested in a desktop and a phone-sized window, but whether the keyboard
 * on a phone leaves the form in view is still checked by hand.
 *
 * Each test comments on a post of its own, made through the API
 * (../../../lib/posts.js), along with any comments the case starts from
 * (../../../lib/postComments.js). They're User1's, apart from one that has
 * to be in User2's feed.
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
const { makeFriends, blockUser, clearRelationship, clearRelationships } = require('../../../lib/relationships')

const config = require('../../lib/config')
const { startBrowser, stopBrowser, openAs, cleanUp } = require('../../lib/browser')
const { checkSuite } = require('../../lib/suites')
const { openPage, followHeaderLink, logOut, logIn, getNotifications, openNotifications, waitForNotification } = require('../../lib/app')
const postLib = require('../../lib/posts')
const commentLib = require('../../lib/comments')
const { eventually } = require('../../lib/wait')

describe('Create PostComment', function() {

    // API sessions, for setting up and cleaning up. The tests themselves act
    // in the browser.
    let user1 = null
    let user2 = null
    let user3 = null
    let user4 = null
    let user5 = null
    let admin = null

    before(async function() {
        await startBrowser()

        user1 = await loginAs('user1')
        user2 = await loginAs('user2')
        user3 = await loginAs('user3')
        user4 = await loginAs('user4')
        user5 = await loginAs('user5')
        admin = await loginAs('user-site-admin')

        // User2 has two friends to mention, User3 and User4. User1, whose
        // posts they all comment on, is a stranger to them, and they see the
        // posts because they're public. So is User5, whose name is like the
        // others'.
        await clearRelationships([ user1, user2, user3, user4, user5 ])
        await makeFriends(user2.session, user2.user.id, user3.session, user3.user.id)
        await makeFriends(user2.session, user2.user.id, user4.session, user4.user.id)

        await deleteAllPostsForUser(user1.session, user1.user.id)
        await deleteAllPostsForUser(user2.session, user2.user.id)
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
            await deleteAllPostsForUser(user2.session, user2.user.id)
            await clearRelationships([ user1, user2, user3, user4, user5 ])
        }
        for (const user of [ user1, user2, user3, user4, user5, admin ]) {
            if ( user ) await logout(user.session)
        }
    })

    /**
     * Make a public post of `author`'s, through the API, for the test to
     * comment on.
     *
     * @param {Object} author Who to post as, as loginAs() returns them:
     * `{ session, user, fixture }`.
     * @param {string} label What the post says, made unique with
     * postLib.uniqueText().
     *
     * @returns {Promise<Post>}
     */
    const createPublicPost = async function(author, label) {
        return await createPost(author.session, author.user.id, {
            visibility: 'public',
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
        await openPage(page, permalinkOf(author, post))
        await postLib.waitForPermalinkPage(page)
        const postLocator = postLib.getPostById(page, post.id)
        assert.equal(await postLocator.count(), 1, `Expected the post on its page.`)
        return postLocator
    }

    /**
     * Get the id of `commentLocator`, a comment the test made in the browser.
     * A value, read from the page.
     *
     * @param {Locator} commentLocator The comment, from
     * commentLib.getCommentByText().
     *
     * @returns {Promise<string>}
     */
    const getIdOf = async function(commentLocator) {
        return (await commentLocator.getAttribute('id')).replace(/^comment-/, '')
    }

    /**
     * Assert that `postLocator` shows exactly one comment including `text`, by
     * `author`, saying `content`.
     *
     * @param {Locator} postLocator The post, from openPost().
     * @param {string} text Text unique to the comment, as it reads.
     * @param {Object} author The user fixture of who wrote it
     * (test/lib/fixtures/users.js): their `name` and `username`.
     * @param {string} [content] What the comment should read, if that's
     * different from `text`: all of it, or how it reads with a mention in
     * it. `text`, by default.
     *
     * @returns {Promise<Locator>} The comment.
     */
    const assertCommented = async function(postLocator, text, author, content = text) {
        const commentLocator = commentLib.getCommentByText(postLocator, text)
        assert.equal(await commentLocator.count(), 1, `Expected the comment "${text}" on the post.`)
        await eventually(async () => assert.equal(await commentLib.getCommentContent(commentLocator).innerText(), content))
        assert.equal(await commentLib.getCommentAuthor(commentLocator).innerText(), author.name)
        assert.equal(await commentLib.getCommentAuthor(commentLocator).getAttribute('href'), `/${author.username}`)
        return commentLocator
    }

    /**
     * Get what each comment on `postLocator` says and who said it, in order. A
     * value, read from the page.
     *
     * @param {Locator} postLocator The post, from openPost().
     *
     * @returns {Promise<Object[]>} `{ author, content }` for each comment:
     * the author's name, and what the comment reads.
     */
    const getThread = async function(postLocator) {
        const thread = []
        for (const commentLocator of await commentLib.getComments(postLocator).all()) {
            thread.push({
                author: await commentLib.getCommentAuthor(commentLocator).innerText(),
                content: await commentLib.getCommentContent(commentLocator).innerText()
            })
        }
        return thread
    }

    /**
     * Assert that `commentLocator` is highlighted, as a comment that's been
     * linked to is.
     *
     * @param {Locator} commentLocator The comment, from
     * commentLib.getCommentById().
     *
     * @returns {Promise<void>}
     */
    const assertHighlighted = async function(commentLocator) {
        const classes = (await commentLocator.getAttribute('class')).split(/\s+/)
        assert.ok(classes.includes('highlight'), `Expected the linked comment to be highlighted: its classes are ${JSON.stringify(classes)}.`)
    }

    /**
     * Get the notification of a mention in a comment, once the notification
     * menu is open.
     *
     * @param {Page} page A window of the user mentioned.
     * @param {Object} mention
     * @param {Object} mention.commenter Who mentioned them, as loginAs()
     * returns them: `{ session, user, fixture }`.
     * @param {string} mention.comment The comment's content, as it was
     * written.
     * @param {Object} mention.postAuthor Who wrote the post the comment is on,
     * as loginAs() returns them.
     * @param {Post} mention.post The post the comment is on.
     *
     * @returns {Locator}
     */
    const getMentionNotification = function(page, { commenter, comment, postAuthor, post }) {
        return getNotifications(page, commentLib.mentionNotificationText({
            commenter: commenter.fixture.name,
            comment: comment,
            postAuthor: postAuthor.fixture.name,
            post: post.content
        }))
    }

    it('As a user, I can comment on a post I can see.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const post = await createPublicPost(user1, 'A post to comment on')
        const text = postLib.uniqueText('First.')
        const commenter = await openAs('user2')
        const author = await openAs('user1')

        // User2 comments: it shows on the post, by them.
        const postLocator = await openPost(commenter.page, user1, post)
        await commentLib.commentOn(postLocator, text)
        await assertCommented(postLocator, text, user2.fixture)

        // It's there for User1 too, on their post.
        const authorsPostLocator = await openPost(author.page, user1, post)
        assert.deepEqual(await getThread(authorsPostLocator), [ { author: user2.fixture.name, content: text } ])
    })

    it('As a user, comments appear in the order they are made.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const post = await createPublicPost(user1, 'A post with a conversation')
        const first = await addComment(user2.session, post.id, postLib.uniqueText('First.'))
        const second = postLib.uniqueText('Second.')
        const third = postLib.uniqueText('Third.')
        const author = await openAs('user1')
        const commenter = await openAs('user2')

        // User1 comments after User2's first comment.
        const authorsPostLocator = await openPost(author.page, user1, post)
        await commentLib.commentOn(authorsPostLocator, second)
        await assertCommented(authorsPostLocator, second, user1.fixture)

        // Then User2 again.
        const postLocator = await openPost(commenter.page, user1, post)
        await commentLib.commentOn(postLocator, third)
        await assertCommented(postLocator, third, user2.fixture)

        // They're in the order they were made.
        assert.deepEqual(await getThread(postLocator), [
            { author: user2.fixture.name, content: first.content },
            { author: user1.fixture.name, content: second },
            { author: user2.fixture.name, content: third }
        ])
    })

    it(`As a user, I'm asked before a comment I've started is discarded.`, { tags: [ 'full-regression' ] }, async function() {
        const post = await createPublicPost(user1, 'A post with a comment to discard')
        const text = postLib.uniqueText('A comment to discard')
        const { page } = await openAs('user2')
        const dialogLocator = commentLib.getDiscardCommentDialog(page)

        const postLocator = await openPost(page, user1, post)
        const startLinkLocator = commentLib.getStartCommentLink(postLocator)
        const formLocator = commentLib.getCommentForm(postLocator)
        const textboxLocator = commentLib.getCommentTextbox(formLocator)

        // With nothing written, Cancel closes the form without asking.
        await commentLib.openCommentForm(postLocator)
        await formLocator.getByRole('button', { name: 'Cancel', exact: true }).click()
        await startLinkLocator.waitFor()
        assert.equal(await dialogLocator.count(), 0)
        assert.equal(await formLocator.count(), 0)

        // With something written, it asks.
        await commentLib.writeComment(postLocator, text)
        await formLocator.getByRole('button', { name: 'Cancel', exact: true }).click()
        await dialogLocator.waitFor()
        assert.equal(await dialogLocator.isVisible(), true, `Expected to be asked whether to discard the comment.`)

        // Keep editing: the form still has the text.
        await dialogLocator.getByRole('button', { name: 'Keep Editing', exact: true }).click()
        await dialogLocator.waitFor({ state: 'detached' })
        assert.equal(await textboxLocator.inputValue(), text)

        // Discard it: the form closes, and starts over empty, with nothing
        // posted.
        await commentLib.discardCommentForm(formLocator)
        assert.equal(await startLinkLocator.isVisible(), true, `Expected the link to start a comment again.`)
        assert.equal(await commentLib.getComments(postLocator).count(), 0)

        await commentLib.openCommentForm(postLocator)
        assert.equal(await textboxLocator.inputValue(), '')
    })

    it('As a user, the comment form stops at 5,000 characters.', { tags: [ 'full-regression' ] }, async function() {
        const post = await createPublicPost(user1, 'A post with a long comment')
        const { page } = await openAs('user2')
        const errorLocator = page.getByText('Comments are limited to 5000 characters...')

        const postLocator = await openPost(page, user1, post)
        await commentLib.openCommentForm(postLocator)
        const textboxLocator = commentLib.getCommentTextbox(commentLib.getCommentForm(postLocator))

        // One character too many: it says so, and doesn't take it.
        await textboxLocator.fill('a'.repeat(5001))
        await errorLocator.waitFor()
        assert.equal(await errorLocator.isVisible(), true)
        assert.equal(await textboxLocator.inputValue(), '')

        // Exactly the limit: it takes it, and the error goes.
        await textboxLocator.fill('a'.repeat(5000))
        await errorLocator.waitFor({ state: 'detached' })
        assert.equal((await textboxLocator.inputValue()).length, 5000)
    })

    it('As a user, I can post a comment of exactly 5,000 characters.', {
        tags: [ 'full-regression' ],
        todo: 'The comment form takes 5,000 characters, but the server only accepts fewer than 5,000, so the comment fails to post.'
    }, async function() {
        const post = await createPublicPost(user1, 'A post with a full-length comment')
        const { page } = await openAs('user2')

        // Exactly 5,000 characters, starting with a uniqueText() to find
        // the comment by.
        const intro = postLib.uniqueText('A full-length comment:')
        const text = `${`${intro} ${'This comment goes on and on. '.repeat(200)}`.substring(0, 4999)}.`
        assert.equal(text.length, 5000)

        const postLocator = await openPost(page, user1, post)
        await commentLib.writeComment(postLocator, text)
        assert.equal(await commentLib.getCommentTextbox(commentLib.getCommentForm(postLocator)).inputValue(), text)

        // Post it: it's posted, all of it, here and after a reload.
        // (submitComment() fails with what the app says if it isn't.)
        await commentLib.submitComment(postLocator)
        await assertCommented(postLocator, intro, user2.fixture, text)

        await page.reload()
        await postLib.waitForPermalinkPage(page)
        await assertCommented(postLocator, intro, user2.fixture, text)
    })

    describe('Mentions', function() {

        it('As a user, I can mention other users in comments.', { tags: [ 'full-regression' ] }, async function() {
            const post = await createPublicPost(user1, 'A post to mention its author on')
            const commenter = await openAs('user2')
            const mentioned = await openAs('user1')
            const page = commenter.page

            // The notification quotes the comment's first 20 characters,
            // which the short uniqueText() makes unique to it.
            const intro = postLib.uniqueText('Hi')
            const suggestionsLocator = commentLib.getMentionSuggestions(page)
            const optionsLocator = suggestionsLocator.getByRole('option')

            /**
             * Assert the users suggested, once the suggestions have caught up
             * with what's been typed: exactly `expected`, each of their names
             * including `typed`.
             *
             * @param {Locator} optionsLocator The suggestions' options.
             * @param {string} typed The mention typed so far, without the
             * '@'.
             * @param {Object[]} expected The users who should be suggested,
             * as loginAs() returns them: `{ session, user, fixture }`.
             *
             * @returns {Promise<void>}
             */
            const assertSuggestions = async function(optionsLocator, typed, expected) {
                const expectedNames = expected.map((user) => user.fixture.name).sort()
                await eventually(async () => {
                    const names = await optionsLocator.allInnerTexts()
                    assert.deepEqual([ ...names ].sort(), expectedNames, `Expected ${expectedNames.join(', ')} to be suggested.`)
                    for (const name of names) {
                        assert.ok(name.toLowerCase().includes(typed.toLowerCase()), `Expected "${name}" to match "${typed}".`)
                    }
                })
            }

            /**
             * Get the position of the suggestion that's selected. A value,
             * read from the page.
             *
             * @param {Locator} optionsLocator The suggestions' options.
             *
             * @returns {Promise<number>} Its index, or -1 if none is.
             */
            const getSelected = async function(optionsLocator) {
                return (await optionsLocator.evaluateAll((shown) => shown.map((option) => option.getAttribute('aria-selected'))))
                    .indexOf('true')
            }

            const postLocator = await openPost(page, user1, post)
            await commentLib.openCommentForm(postLocator)
            const textboxLocator = commentLib.getCommentTextbox(commentLib.getCommentForm(postLocator))

            // Start a mention with the beginning of User1's name. The users
            // suggested are User2's friends, User3 and User4, and User1, whose
            // post it is. Not User5, whose name is like theirs but who is
            // neither, and not User2.
            await textboxLocator.pressSequentially(`${intro} `)
            await commentLib.typeMention(textboxLocator, '@Test Us', 'Test Us')
            await assertSuggestions(optionsLocator, 'Test Us', [ user1, user3, user4 ])

            // Type more of it: they still match.
            await commentLib.typeMention(textboxLocator, 'er', 'Test User')
            await assertSuggestions(optionsLocator, 'Test User', [ user1, user3, user4 ])

            // Walk down the list and back up: the selection follows.
            assert.equal(await getSelected(optionsLocator), 0, `Expected the first suggestion to be selected.`)
            await textboxLocator.press('ArrowDown')
            await eventually(async () => assert.equal(await getSelected(optionsLocator), 1, `Expected the selection to move down.`))
            await textboxLocator.press('ArrowUp')
            await eventually(async () => assert.equal(await getSelected(optionsLocator), 0, `Expected the selection to move back up.`))

            // Select User1 and press Enter: the mention is completed with
            // their username, and the suggestions close.
            const index = (await optionsLocator.allInnerTexts()).indexOf(user1.fixture.name)
            for (let step = 0; step < index; step++) {
                await textboxLocator.press('ArrowDown')
            }
            await eventually(async () => assert.equal(await getSelected(optionsLocator), index))
            await textboxLocator.press('Enter')
            await suggestionsLocator.waitFor({ state: 'detached' })
            assert.equal(await textboxLocator.inputValue(), `${intro} @${user1.fixture.username} `)

            // Post it: the comment shows the mention by User1's name, as a
            // link to their profile.
            await textboxLocator.pressSequentially('is mentioned.')
            const text = `${intro} @${user1.fixture.username} is mentioned.`
            await commentLib.submitComment(postLocator)
            const commentLocator = await assertCommented(postLocator, intro, user2.fixture, `${intro} @${user1.fixture.name} is mentioned.`)
            const mentionLinkLocator = commentLocator.getByRole('link', { name: `@${user1.fixture.name}`, exact: true })
            assert.equal(await mentionLinkLocator.getAttribute('href'), `/${user1.fixture.username}`)
            const id = await getIdOf(commentLocator)

            // User1 is notified.
            const notificationLocator = getMentionNotification(mentioned.page, {
                commenter: user2, comment: text, postAuthor: user1, post
            })
            await waitForNotification(mentioned.page, notificationLocator)
            assert.equal(await notificationLocator.count(), 1, `Expected one notification of the mention.`)

            // It links to the comment, which is highlighted.
            await notificationLocator.click()
            await mentioned.page.waitForURL((url) => url.pathname === permalinkOf(user1, post) && url.hash === `#comment-${id}`)
            await postLib.waitForPermalinkPage(mentioned.page)
            const linkedCommentLocator = commentLib.getCommentById(postLib.getPostById(mentioned.page, post.id), id)
            assert.equal(await linkedCommentLocator.count(), 1, `Expected the notification to open the comment.`)
            await assertHighlighted(linkedCommentLocator)
        })

        it(`As a user, I'm notified of mentions and subscribed comments even when someone else involved has blocked the commenter.`, { tags: [ 'full-regression' ] }, async function() {
            const post = await createPublicPost(user1, 'A post with a block among its commenters')
            const author = await openAs('user1')
            const blocker = await openAs('user3')
            const subscriber = await openAs('user4')
            const commenter = await openAs('user2')

            // User3, then User4, comment, which subscribes them to the post.
            // User3 is notified of User4's comment: they're subscribed.
            await addComment(user3.session, post.id, postLib.uniqueText(`User3's comment`))
            const fromUser4 = await addComment(user4.session, post.id, postLib.uniqueText(`User4's comment`))
            await waitForNotification(blocker.page, getNotifications(blocker.page, commentLib.subscriberNotificationText({
                commenter: user4.fixture.name,
                comment: fromUser4.content,
                post: post.content
            })))

            // User3 blocks User2. The block replaces their friendship, which
            // is put back afterwards for the tests that follow.
            await blockUser(user3.session, user3.user.id, user2.user.id)
            try {
                // User2 mentions User3, then User1.
                const text = `@${user3.fixture.username} @${user1.fixture.username} Hello.`
                await commentLib.commentOn(await openPost(commenter.page, user1, post), text)

                // User1 is notified of the mention.
                const mentionNotificationLocator = getMentionNotification(author.page, {
                    commenter: user2, comment: text, postAuthor: user1, post
                })
                await waitForNotification(author.page, mentionNotificationLocator)
                assert.equal(await mentionNotificationLocator.count(), 1, `Expected User1 to be notified of the mention.`)

                // User4 is notified of the comment.
                const subscriberNotificationLocator = getNotifications(subscriber.page, commentLib.subscriberNotificationText({
                    commenter: user2.fixture.name,
                    comment: text,
                    post: post.content
                }))
                await waitForNotification(subscriber.page, subscriberNotificationLocator)
                assert.equal(await subscriberNotificationLocator.count(), 1, `Expected User4 to be notified of the comment.`)

                // User3 isn't notified of it at all. The worker sends all of a
                // comment's notifications together, so with User1's and
                // User4's here, User3's would be too.
                await openNotifications(blocker.page)
                assert.equal(await getNotifications(blocker.page, `"${text.substring(0, 20)}...", on`).count(), 0,
                    `Expected User3 not to be notified of the comment of a user they've blocked.`)
            } finally {
                await clearRelationship(user2.session, user2.user.id, user3.session, user3.user.id)
                await makeFriends(user2.session, user2.user.id, user3.session, user3.user.id)
            }
        })
    })

    describe('Replies', function() {

        it(`As a user, I can reply to another user's comment.`, { tags: [ 'full-regression' ] }, async function() {
            const post = await createPublicPost(user1, 'A post with a reply')
            const theirs = await addComment(user1.session, post.id, postLib.uniqueText('Reply to me.'))
            const mine = postLib.uniqueText('Me first.')
            const commenter = await openAs('user2')
            const mentioned = await openAs('user1')
            const page = commenter.page

            const postLocator = await openPost(page, user1, post)
            await commentLib.commentOn(postLocator, mine)
            const myCommentLocator = await assertCommented(postLocator, mine, user2.fixture)

            // User1's comment has a "Reply" link, in its bottom right corner,
            // under what it says, beside its like button. User2's own doesn't.
            const theirCommentLocator = commentLib.getCommentById(postLocator, theirs.id)
            const replyLinkLocator = commentLib.getReplyLink(theirCommentLocator)
            assert.equal(await replyLinkLocator.count(), 1, `Expected a Reply link on User1's comment.`)
            assert.equal(await replyLinkLocator.innerText(), 'Reply')
            assert.equal(await replyLinkLocator.getAttribute('aria-label'), `Reply to ${user1.fixture.name}`)
            const commentBox = await theirCommentLocator.boundingBox()
            const contentBox = await commentLib.getCommentContent(theirCommentLocator).boundingBox()
            const replyBox = await replyLinkLocator.boundingBox()
            assert.ok(replyBox.y >= contentBox.y + contentBox.height, `Expected the Reply link under the comment's text.`)
            assert.ok(replyBox.x >= commentBox.x + commentBox.width / 2, `Expected the Reply link on the comment's right.`)
            const likeBox = await theirCommentLocator.getByRole('button', { name: 'Like comment', exact: true }).boundingBox()
            assert.ok(Math.abs((likeBox.y + likeBox.height / 2) - (replyBox.y + replyBox.height / 2)) < replyBox.height
                && likeBox.x + likeBox.width <= replyBox.x, `Expected the Reply link beside the comment's like button.`)
            assert.equal(await commentLib.getReplyLink(myCommentLocator).count(), 0, `Expected no Reply link on User2's own comment.`)

            // Reply: a new comment form opens at the end of the thread, with
            // the cursor after a mention of User1.
            await replyLinkLocator.click()
            const formLocator = commentLib.getCommentForm(postLocator)
            const textboxLocator = commentLib.getCommentTextbox(formLocator)
            await textboxLocator.waitFor()
            const mention = `@${user1.fixture.username} `
            assert.equal(await textboxLocator.inputValue(), mention)
            const lastBox = await commentLib.getComments(postLocator).last().boundingBox()
            assert.ok((await formLocator.boundingBox()).y >= lastBox.y + lastBox.height, `Expected the form after the last comment.`)
            assert.deepEqual(await textboxLocator.evaluate((element) => ({
                focused: document.activeElement === element,
                start: element.selectionStart,
                end: element.selectionEnd
            })), { focused: true, start: mention.length, end: mention.length })

            // Finish it, and post it: it's last in the thread, showing the
            // mention by User1's name.
            const replying = postLib.uniqueText('Replying.')
            await page.keyboard.type(replying)
            await commentLib.submitComment(postLocator)
            const text = `${mention}${replying}`
            const replyCommentLocator = await assertCommented(postLocator, replying, user2.fixture, `@${user1.fixture.name} ${replying}`)
            const ids = await commentLib.getCommentIds(postLocator)
            assert.equal(ids.length, 3)
            assert.equal(ids[2], await getIdOf(replyCommentLocator), `Expected the reply at the end of the thread.`)

            // User1 is notified of the mention.
            const notificationLocator = getMentionNotification(mentioned.page, {
                commenter: user2, comment: text, postAuthor: user1, post
            })
            await waitForNotification(mentioned.page, notificationLocator)
            assert.equal(await notificationLocator.count(), 1, `Expected User1 to be notified of the reply.`)
        })

        it(`As a user, replying doesn't discard a comment I'm already writing.`, { tags: [ 'full-regression' ] }, async function() {
            const post = await createPublicPost(user1, 'A post with a reply to a draft')
            const theirs = await addComment(user1.session, post.id, postLib.uniqueText('Reply to me.'))
            const { page } = await openAs('user2')
            const warningLocator = page.getByRole('alert').filter({ hasText: `You're already replying.` })

            const postLocator = await openPost(page, user1, post)
            const replyLinkLocator = commentLib.getReplyLink(commentLib.getCommentById(postLocator, theirs.id))
            const formLocator = commentLib.getCommentForm(postLocator)
            const textboxLocator = commentLib.getCommentTextbox(formLocator)
            const replying = `Draft in progress. @${user1.fixture.username} `

            // With a draft started, Reply adds the mention to the end of it.
            await commentLib.writeComment(postLocator, 'Draft in progress.')
            await replyLinkLocator.click()
            await eventually(async () => assert.equal(await textboxLocator.inputValue(), replying))

            // Reply again: it doesn't mention User1 twice, and says why, for a
            // few seconds.
            await replyLinkLocator.click()
            await warningLocator.waitFor()
            assert.equal(await warningLocator.innerText(), `You're already replying.`)
            assert.equal(await textboxLocator.inputValue(), replying)
            await warningLocator.waitFor({ state: 'detached', timeout: 10000 })

            // Reply twice more, the second time while the first's warning is
            // still up: there's one warning, and it lasts its few seconds from
            // the second click, not the first.
            await replyLinkLocator.click()
            await warningLocator.waitFor()
            await page.waitForTimeout(1500)
            await replyLinkLocator.click()
            const lastClick = Date.now()
            assert.equal(await warningLocator.count(), 1, `Expected one warning.`)
            await warningLocator.waitFor({ state: 'detached', timeout: 10000 })
            const shown = Date.now() - lastClick
            assert.ok(shown >= 2500, `Expected the warning to last a few seconds after the last click, but it went after ${shown}ms.`)
            assert.equal(await textboxLocator.inputValue(), replying)

            // Cancel the draft.
            await commentLib.discardCommentForm(formLocator)
            assert.equal(await commentLib.getStartCommentLink(postLocator).isVisible(), true)
        })

        it('As a user, replying in a long thread brings the comment form into view.', { tags: [ 'full-regression' ] }, async function() {
            const post = await createPublicPost(user1, 'A post with a long thread')
            const ids = []
            for (let index = 1; index <= 12; index++) {
                const text = `${postLib.uniqueText(`Comment ${index} of a long thread.`)} ${'This thread goes on and on. '.repeat(6)}`
                ids.push((await addComment(user1.session, post.id, text)).id)
            }

            /**
             * Assert that `locator` is in view: within `area`, the part of the
             * window between the header and the bottom.
             *
             * @param {Locator} locator
             * @param {string} what What it is, to say what isn't in view.
             * @param {Object} area The part of the window to be in.
             * @param {string} area.name The window's name, from
             * config.VIEWPORTS, to say which it is.
             * @param {number} area.top Where the area starts: the bottom of
             * the header.
             * @param {number} area.bottom Where it ends: the bottom of the
             * window.
             *
             * @returns {Promise<void>}
             */
            const assertInView = async function(locator, what, area) {
                const box = await locator.boundingBox()
                assert.ok(box.y >= area.top && box.y + box.height <= area.bottom,
                    `On ${area.name}, expected the ${what} in view, between ${area.top} and ${area.bottom}, `
                    + `but it's from ${box.y} to ${box.y + box.height}.`)
            }

            // In a desktop window and a phone-sized one. (Whether the
            // keyboard on a phone leaves the form in view is checked by hand.)
            for (const [ name, viewport ] of Object.entries(config.VIEWPORTS)) {
                const { page } = await openAs('user2', { viewport: viewport })
                const postLocator = await openPost(page, user1, post)
                await commentLib.getCommentById(postLocator, ids[ids.length - 1]).waitFor()

                // The thread is taller than the window. Go to the top of it.
                const height = await page.evaluate(() => document.documentElement.scrollHeight)
                assert.ok(height > viewport.height * 2, `On ${name}, expected the thread to be taller than the window: the page is ${height} high.`)
                await page.evaluate(() => window.scrollTo(0, 0))

                // Reply to one of the first comments: the form, its buttons
                // and all, is in view below the header, and ready to type in.
                await commentLib.getReplyLink(commentLib.getCommentById(postLocator, ids[1])).click()
                const formLocator = commentLib.getCommentForm(postLocator)
                const textboxLocator = commentLib.getCommentTextbox(formLocator)
                await textboxLocator.waitFor()
                const header = await page.getByRole('banner').boundingBox()
                const area = { name: name, top: header.y + header.height, bottom: viewport.height }
                await eventually(async () => {
                    assert.ok(await page.evaluate(() => window.scrollY) > 0, `On ${name}, expected the page to scroll.`)
                    await assertInView(formLocator, 'comment form', area)
                    await assertInView(formLocator.getByRole('button', { name: 'Cancel', exact: true }), 'Cancel button', area)
                    await assertInView(formLocator.getByRole('button', { name: 'Comment', exact: true }), 'Comment button', area)
                })
                assert.equal(await textboxLocator.evaluate((element) => document.activeElement === element), true,
                    `On ${name}, expected the comment form to be focused.`)
            }
        })

        it('As a user, the "Reply" link only appears where I can reply.', { tags: [ 'full-regression' ] }, async function() {
            const post = await createPublicPost(user1, 'A post with a comment to moderate')
            const theirs = await addComment(user1.session, post.id, postLib.uniqueText('A comment to flag'))
            const flagger = await openAs('user2')
            const moderator = await openAs('user-site-admin')
            const page = moderator.page

            // User2 flags User1's comment.
            await commentLib.flagComment(commentLib.getCommentById(await openPost(flagger.page, user1, post), theirs.id))

            // In the site moderation queue, it has no Reply link.
            const queuedCommentLocator = commentLib.getCommentById(page, theirs.id)
            await openPage(page, '/admin/moderation')
            await queuedCommentLocator.waitFor()
            assert.equal(await commentLib.getCommentContent(queuedCommentLocator).innerText(), theirs.content)
            assert.equal(await commentLib.getReplyLink(queuedCommentLocator).count(), 0, `Expected no Reply link in the moderation queue.`)

            // Seen in context, in the post's thread, it has one.
            await page.getByRole('link', { name: 'View Context', exact: true }).and(page.locator(`[href$="#comment-${theirs.id}"]`)).click()
            await page.waitForURL((url) => url.pathname === permalinkOf(user1, post))
            await postLib.waitForPermalinkPage(page)
            const inContextCommentLocator = commentLib.getCommentById(postLib.getPostById(page, post.id), theirs.id)
            assert.equal(await inContextCommentLocator.count(), 1, `Expected the comment in its post's thread.`)
            assert.equal(await commentLib.getReplyLink(inContextCommentLocator).count(), 1, `Expected a Reply link in the thread.`)

            // Remove it, from the queue. The queue's cards have no role or
            // name, so this one is found by class, as the card with the
            // comment in it.
            await openPage(page, '/admin/moderation')
            await queuedCommentLocator.waitFor()
            const cardLocator = page.locator('.post-comment-awaiting-admin-moderation').filter({ has: queuedCommentLocator })
            await cardLocator.getByRole('button', { name: 'Reject', exact: true }).click()
            await queuedCommentLocator.waitFor({ state: 'detached' })

            // User2 sees it removed, with no Reply link.
            const postLocator = await openPost(flagger.page, user1, post)
            const removedCommentLocator = commentLib.getCommentById(postLocator, theirs.id)
            assert.equal(await removedCommentLocator.count(), 1, `Expected the removed comment's place in the thread.`)
            assert.equal(await commentLib.getCommentContent(removedCommentLocator).innerText(), 'Comment removed by a Site moderator.')
            assert.equal(await postLocator.getByText(theirs.content).count(), 0)
            assert.equal(await commentLib.getReplyLink(removedCommentLocator).count(), 0, `Expected no Reply link on a removed comment.`)
        })
    })

    describe('Drafts', function() {

        it('As a user, my comment drafts are saved as long as I am logged in.', { tags: [ 'full-regression' ] }, async function() {
            // User1's posts aren't in User2's feed, since they aren't
            // friends, so this draft is on a post of User2's own, which is.
            const post = await createPost(user2.session, user2.user.id, {
                visibility: 'private',
                content: postLib.uniqueText('A post with a draft on the feed')
            })
            const draft = postLib.uniqueText('A draft')
            const window = await openAs('user2')
            let page = window.page
            let postLocator = postLib.getPostById(page, post.id)

            /**
             * Assert that the post's comment form has opened again, with
             * `draft` in it.
             *
             * @param {Locator} postLocator The post, from postLib.getPostById().
             * @param {string} draft What the form should have in it.
             *
             * @returns {Promise<void>}
             */
            const assertDraft = async function(postLocator, draft) {
                const textboxLocator = commentLib.getCommentTextbox(commentLib.getCommentForm(postLocator))
                await textboxLocator.waitFor()
                assert.equal(await textboxLocator.inputValue(), draft)
            }

            // Write a draft on the post, in User2's feed.
            await openPage(page, '/')
            await postLib.waitForPostList(page)
            assert.equal(await postLocator.count(), 1, `Expected User2's post in their feed.`)
            await commentLib.writeComment(postLocator, draft)

            // Navigate away from the feed and back.
            await followHeaderLink(page, 'Friends')
            await page.waitForURL('/friends')
            await followHeaderLink(page, 'Feeds')
            await postLib.waitForPostList(page)
            await assertDraft(postLocator, draft)

            // Close the window, open a new one and load the feed.
            await page.close()
            page = await window.context.newPage()
            postLocator = postLib.getPostById(page, post.id)
            await openPage(page, '/')
            await postLib.waitForPostList(page)
            await assertDraft(postLocator, draft)

            // Post it: it's posted, and the draft is gone, after a reload too.
            await commentLib.submitComment(postLocator)
            await assertCommented(postLocator, draft, user2.fixture)

            await page.reload()
            await postLib.waitForPostList(page)
            await commentLib.getShowCommentsLink(postLocator).click()
            await assertCommented(postLocator, draft, user2.fixture)
            assert.equal(await commentLib.getStartCommentLink(postLocator).isVisible(), true, `Expected no draft left.`)
        })

        it(`As a user, my comment drafts keep being saved after I've posted a comment.`, { tags: [ 'full-regression' ] }, async function() {
            const post = await createPublicPost(user1, 'A post with two comments')
            const first = postLib.uniqueText('A first comment')
            const draft = postLib.uniqueText('A second, in draft')
            const { page } = await openAs('user2')
            const postLocator = await openPost(page, user1, post)
            const textboxLocator = commentLib.getCommentTextbox(commentLib.getCommentForm(postLocator))

            // Post a comment, then, without reloading, start another.
            await commentLib.commentOn(postLocator, first)
            await assertCommented(postLocator, first, user2.fixture)
            await commentLib.writeComment(postLocator, draft)

            // Reload: the second is still in draft.
            await page.reload()
            await postLib.waitForPermalinkPage(page)
            await textboxLocator.waitFor()
            assert.equal(await textboxLocator.inputValue(), draft)

            // Post it: it's posted, and the draft is gone, after a reload too.
            await commentLib.submitComment(postLocator)
            await assertCommented(postLocator, draft, user2.fixture)

            await page.reload()
            await postLib.waitForPermalinkPage(page)
            assert.deepEqual(await getThread(postLocator), [
                { author: user2.fixture.name, content: first },
                { author: user2.fixture.name, content: draft }
            ])
            assert.equal(await commentLib.getStartCommentLink(postLocator).isVisible(), true, `Expected no draft left.`)
        })

        it('As a user, my comment drafts keep being saved after a comment fails to post.', { tags: [ 'full-regression' ] }, async function() {
            const post = await createPublicPost(user1, 'A post with a comment that fails')
            const draft = postLib.uniqueText('A draft to try')
            const edited = postLib.uniqueText('A draft, edited after it failed')
            const { page, context } = await openAs('user2')
            const postLocator = await openPost(page, user1, post)
            const formLocator = commentLib.getCommentForm(postLocator)
            const textboxLocator = commentLib.getCommentTextbox(formLocator)
            const errorLocator = commentLib.getCommentErrorDialog(page)

            await commentLib.writeComment(postLocator, draft)

            // Go offline, and try to post it: it fails, saying so, and the
            // draft stays in the form.
            await context.setOffline(true)
            try {
                await formLocator.getByRole('button', { name: 'Comment', exact: true }).click()
                await errorLocator.waitFor()
                assert.match(await errorLocator.innerText(), /^Attempt to create comment failed\. This is probably a network error\./)
                await errorLocator.getByRole('button', { name: 'Continue', exact: true }).click()
                await errorLocator.waitFor({ state: 'detached' })
                assert.equal(await textboxLocator.inputValue(), draft)

                // Edit it.
                await textboxLocator.fill(edited)
            } finally {
                await context.setOffline(false)
            }

            // Back online, reload: the edited draft is in the form, and
            // nothing was posted.
            await page.reload()
            await postLib.waitForPermalinkPage(page)
            await textboxLocator.waitFor()
            assert.equal(await textboxLocator.inputValue(), edited)
            assert.equal(await commentLib.getComments(postLocator).count(), 0)
        })

        it('As a user, my comment drafts are deleted when I log out.', { tags: [ 'full-regression' ] }, async function() {
            const post = await createPublicPost(user1, 'A post with a draft to lose')
            const draft = postLib.uniqueText('A draft to lose')
            // Its own session, since logging out ends it.
            const { page, fixture } = await openAs('user2', { fresh: true })

            const postLocator = await openPost(page, user1, post)
            await commentLib.writeComment(postLocator, draft)

            await logOut(page)
            await logIn(page, fixture)

            // The draft is gone: the form isn't open, and opens empty.
            await openPost(page, user1, post)
            assert.equal(await commentLib.getStartCommentLink(postLocator).isVisible(), true, `Expected no draft.`)
            assert.equal(await page.getByText(draft).count(), 0)

            await commentLib.openCommentForm(postLocator)
            assert.equal(await commentLib.getCommentTextbox(commentLib.getCommentForm(postLocator)).inputValue(), '')
        })

        it('As a user, I can cancel a comment draft, which deletes it.', { tags: [ 'full-regression' ] }, async function() {
            const post = await createPublicPost(user1, 'A post with a draft to cancel')
            const draft = postLib.uniqueText('A draft to cancel')
            const { page } = await openAs('user2')
            const postLocator = await openPost(page, user1, post)

            /**
             * Assert that `draft` is gone from `postLocator`: its comment form
             * isn't open, and the draft is nowhere on the page.
             *
             * @param {Locator} postLocator The post, from openPost().
             * @param {string} draft What the form had in it.
             *
             * @returns {Promise<void>}
             */
            const assertNoDraft = async function(postLocator, draft) {
                assert.equal(await commentLib.getStartCommentLink(postLocator).isVisible(), true, `Expected no draft.`)
                assert.equal(await commentLib.getCommentForm(postLocator).count(), 0)
                assert.equal(await postLocator.page().getByText(draft).count(), 0)
            }

            await commentLib.writeComment(postLocator, draft)
            await commentLib.discardCommentForm(commentLib.getCommentForm(postLocator))
            await assertNoDraft(postLocator, draft)

            // Still, after a reload...
            await page.reload()
            await postLib.waitForPermalinkPage(page)
            await assertNoDraft(postLocator, draft)

            // ... and after navigating away and back.
            await followHeaderLink(page, 'Friends')
            await page.waitForURL('/friends')
            await page.goBack()
            await page.waitForURL((url) => url.pathname === permalinkOf(user1, post))
            await postLib.waitForPermalinkPage(page)
            await assertNoDraft(postLocator, draft)

            // The form opens empty.
            await commentLib.openCommentForm(postLocator)
            assert.equal(await commentLib.getCommentTextbox(commentLib.getCommentForm(postLocator)).inputValue(), '')
        })
    })
})
