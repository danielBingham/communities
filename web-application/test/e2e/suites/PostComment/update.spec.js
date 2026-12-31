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
 * Update PostComment: documentation/testing/test-cases/PostComment/update/
 *
 * Every case but the requests to the API, which are run by hand. The post
 * the comments are on, and the comments each test edits, are made through
 * the API (../../../lib/posts.js and ../../../lib/postComments.js).
 *
 * One case covers a bug that hasn't been fixed: editing a comment to mention
 * someone doesn't notify them. Its test is a to-do (Node's test runner's
 * `todo` option), which runs and reports how it went without failing the
 * run, until the bug is fixed and the option can come off.
 *
 * Each test is tagged with every suite it's in (see ../../lib/suites.js):
 * all of them 'full-regression', and the Smoke Test's cases 'smoke-test'
 * too.
 ******************************************************************************/

const { describe, it, before, after, afterEach } = require('node:test')
const assert = require('node:assert/strict')

const { loginAs } = require('../../../lib/authentication')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../lib/testUsers')
const { createPost, createGroupPost } = require('../../../lib/posts')
const { addComment } = require('../../../lib/postComments')
const { createGroup, deleteGroup, joinOpenGroup } = require('../../../lib/groups')
const { flagForGroup } = require('../../../lib/groupModerations')
const { makeFriends } = require('../../../lib/relationships')

const { startBrowser, stopBrowser, openAs, cleanUp } = require('../../lib/browser')
const { checkSuite } = require('../../lib/suites')
const { openPage, followHeaderLink, logOut, logIn, getNotifications, waitForNotification } = require('../../lib/app')
const postLib = require('../../lib/posts')
const commentLib = require('../../lib/comments')

describe('Update PostComment', function() {

    // API sessions, for setting up and cleaning up.
    let user1 = null
    let user2 = null
    let user3 = null

    // User1's public post, which the tests comment on, made through the API.
    let post = null

    // User1's group, which User2 has joined, made by the test that needs it.
    let group = null

    before(async function() {
        await startBrowser()

        await createSuiteUsers({
            'user1': { name: 'Test User1' },
            'user2': { name: 'Test User2' },
            'user3': { name: 'Test User3' }
        })

        user1 = await loginAs('user1')
        user2 = await loginAs('user2')
        user3 = await loginAs('user3')

        // User3 is User2's friend, to mention. User1 is a stranger to both,
        // and they see the post because it's public.
        await makeFriends(user2.session, user2.user.id, user3.session, user3.user.id)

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
        if ( group !== null ) {
            await deleteGroup(user1.session, group.id)
        }
        await deleteSuiteUsers()
    })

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
     * Assert that `postLocator` shows the comment with this id, saying `text`,
     * and not in an edit.
     *
     * @param {Locator} postLocator The post, from openPost().
     * @param {string} id The comment's id.
     * @param {string} text What the comment should say.
     *
     * @returns {Promise<void>}
     */
    const assertComment = async function(postLocator, id, text) {
        const commentLocator = commentLib.getCommentById(postLocator, id)
        assert.equal(await commentLocator.count(), 1, `Expected the comment on the post.`)
        assert.equal(await commentLib.getCommentContent(commentLocator).innerText(), text)
        assert.equal(await commentLib.getEditForm(postLocator).count(), 0, `Expected no edit open.`)
    }

    /**
     * Assert that `postLocator` shows the edit of a comment open, with `text`
     * in it.
     *
     * @param {Locator} postLocator The post, from openPost().
     * @param {string} text What the edit should have in it.
     *
     * @returns {Promise<void>}
     */
    const assertEditing = async function(postLocator, text) {
        await commentLib.waitForEditForm(postLocator)
        assert.equal(await commentLib.getCommentTextbox(commentLib.getEditForm(postLocator)).inputValue(), text)
    }

    it('As a user, I can edit my comments.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const original = await addComment(user2.session, post.id, postLib.uniqueText('Before the edit'))
        const edited = postLib.uniqueText('After the edit')
        const { page } = await openAs('user2')

        const postLocator = await openPost(page, user1, post)
        const commentLocator = commentLib.getCommentById(postLocator, original.id)
        await assertComment(postLocator, original.id, original.content)

        // The edit starts with the comment's text.
        await commentLib.editComment(postLocator, commentLocator)
        const textboxLocator = commentLib.getCommentTextbox(commentLib.getEditForm(postLocator))
        assert.equal(await textboxLocator.inputValue(), original.content)
        await textboxLocator.fill(edited)
        await commentLib.saveCommentEdit(postLocator, commentLocator)

        // The comment shows the edit, here and after a reload.
        await assertComment(postLocator, original.id, edited)
        assert.equal(await postLocator.getByText(original.content).count(), 0)

        await page.reload()
        await postLib.waitForPermalinkPage(page)
        await assertComment(postLocator, original.id, edited)
        assert.equal(await postLocator.getByText(original.content).count(), 0)
    })

    it('As a user, I can cancel edits on my comments.', { tags: [ 'full-regression' ] }, async function() {
        const original = await addComment(user2.session, post.id, postLib.uniqueText('A comment to keep'))
        const cancelled = postLib.uniqueText('An edit to cancel')
        const { page } = await openAs('user2')

        const postLocator = await openPost(page, user1, post)
        const commentLocator = commentLib.getCommentById(postLocator, original.id)
        await commentLib.editComment(postLocator, commentLocator)
        await commentLib.getCommentTextbox(commentLib.getEditForm(postLocator)).fill(cancelled)
        await commentLib.discardCommentForm(commentLib.getEditForm(postLocator))

        // The comment shows its original text, here and after a reload.
        await assertComment(postLocator, original.id, original.content)
        assert.equal(await postLocator.getByText(cancelled).count(), 0)

        await page.reload()
        await postLib.waitForPermalinkPage(page)
        await assertComment(postLocator, original.id, original.content)
    })

    it(`As a user, I'm asked before my edits to a comment are discarded.`, { tags: [ 'full-regression' ] }, async function() {
        const original = await addComment(user2.session, post.id, postLib.uniqueText('A comment to change'))
        const changed = postLib.uniqueText('A change to discard')
        const { page } = await openAs('user2')
        const dialogLocator = commentLib.getDiscardCommentDialog(page)

        const postLocator = await openPost(page, user1, post)
        const commentLocator = commentLib.getCommentById(postLocator, original.id)
        const formLocator = commentLib.getEditForm(postLocator)
        const textboxLocator = commentLib.getCommentTextbox(formLocator)

        // Without a change, Cancel closes the edit without asking.
        await commentLib.editComment(postLocator, commentLocator)
        await formLocator.getByRole('button', { name: 'Cancel', exact: true }).click()
        await commentLocator.waitFor()
        assert.equal(await dialogLocator.count(), 0)
        await assertComment(postLocator, original.id, original.content)

        // With one, it asks.
        await commentLib.editComment(postLocator, commentLocator)
        await textboxLocator.fill(changed)
        await formLocator.getByRole('button', { name: 'Cancel', exact: true }).click()
        await dialogLocator.waitFor()
        assert.equal(await dialogLocator.isVisible(), true, `Expected to be asked whether to discard the edits.`)

        // Keep editing: the edit still has the change.
        await dialogLocator.getByRole('button', { name: 'Keep Editing', exact: true }).click()
        await dialogLocator.waitFor({ state: 'detached' })
        await assertEditing(postLocator, changed)

        // Discard it: the comment is as it was.
        await commentLib.discardCommentForm(formLocator)
        await assertComment(postLocator, original.id, original.content)
        assert.equal(await postLocator.getByText(changed).count(), 0)
    })

    it('As a user, I can edit a comment I opened by its link, after it was flagged.', { tags: [ 'full-regression' ] }, async function() {
        group = await createGroup(user1.session)
        await joinOpenGroup(user2.session, group.id, user2.user.id)
        const groupPost = await createGroupPost(user1.session, user1.user.id, group.id, group.type, {
            content: postLib.uniqueText('A group post to comment on')
        })
        const original = await addComment(user2.session, groupPost.id, postLib.uniqueText('A comment to flag'))
        const edited = postLib.uniqueText('An edit once flagged')

        // User2 opens the link to their comment.
        const { page } = await openAs('user2')
        await openPage(page, `/group/${group.slug}/${groupPost.id}#comment-${original.id}`)
        await postLib.waitForPermalinkPage(page)
        const postLocator = postLib.getPostById(page, groupPost.id)
        const commentLocator = commentLib.getCommentById(postLocator, original.id)
        await assertComment(postLocator, original.id, original.content)
        const classes = (await commentLocator.getAttribute('class')).split(/\s+/)
        assert.ok(classes.includes('highlight'), `Expected the linked comment to be highlighted: its classes are ${JSON.stringify(classes)}.`)

        // User1 flags it while User2 has it open, so User2's page first hears
        // of the flag when it saves the edit.
        await flagForGroup(user1.session, user1.user.id, group.id, groupPost.id, original.id)
        await commentLib.editComment(postLocator, commentLocator)
        await commentLib.getCommentTextbox(commentLib.getEditForm(postLocator)).fill(edited)
        await commentLib.saveCommentEdit(postLocator, commentLocator)

        await assertComment(postLocator, original.id, edited)
    })

    it(`A user cannot edit another user's comment.`, { tags: [ 'full-regression' ] }, async function() {
        const comment = await addComment(user2.session, post.id, postLib.uniqueText(`A comment of User2's`))
        const author = await openAs('user1')
        const commenter = await openAs('user2')

        /**
         * Open `commentLocator`'s menu and get what's in it.
         *
         * @param {Locator} commentLocator The comment, from
         * commentLib.getCommentById().
         *
         * @returns {Promise<string[]>} The menu's items: 'Copy Link', 'edit',
         * and so on.
         */
        const getActions = async function(commentLocator) {
            await commentLib.openCommentMenu(commentLocator)
            return (await commentLib.getCommentMenuItems(commentLocator).allInnerTexts()).map((item) => item.trim())
        }

        // User1, whose post it's on, isn't offered "edit" on User2's comment.
        const theirCommentLocator = commentLib.getCommentById(await openPost(author.page, user1, post), comment.id)
        assert.equal(await theirCommentLocator.count(), 1, `Expected User2's comment on User1's post.`)
        const theirActions = await getActions(theirCommentLocator)
        assert.ok(theirActions.includes('Copy Link'), `Expected the menu to open: it has ${JSON.stringify(theirActions)}.`)
        assert.ok( ! theirActions.includes('edit'), `Expected no edit on someone else's comment: ${JSON.stringify(theirActions)}.`)

        // User2 is, on their own.
        const myCommentLocator = commentLib.getCommentById(await openPost(commenter.page, user1, post), comment.id)
        const myActions = await getActions(myCommentLocator)
        assert.ok(myActions.includes('edit'), `Expected edit on one's own comment: ${JSON.stringify(myActions)}.`)
    })

    describe('Mentions', function() {

        /**
         * Get the notification of a mention in a comment, once the
         * notification menu is open.
         *
         * @param {Page} page A window of the user mentioned.
         * @param {Object} mention
         * @param {Object} mention.commenter Who mentioned them, as loginAs()
         * returns them: `{ session, user, fixture }`.
         * @param {string} mention.comment The comment's content, as it was
         * written.
         * @param {Object} mention.postAuthor Who wrote the post the comment is
         * on, as loginAs() returns them.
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

        it('As a user, I am not notified again when a comment mentioning me is edited.', { tags: [ 'full-regression' ] }, async function() {
            // The notification quotes the comment's first 20 characters,
            // which the short uniqueText() makes unique to it. The edit keeps
            // them, so a second notification would quote them too.
            const intro = postLib.uniqueText('Hi')
            const original = await addComment(user2.session, post.id, `${intro} @${user3.fixture.username}, before the edit.`)
            const edited = `${intro} @${user3.fixture.username}, after the edit.`
            const mentioned = await openAs('user3')
            const commenter = await openAs('user2')
            const notificationLocator = getMentionNotification(mentioned.page, {
                commenter: user2, comment: original.content, postAuthor: user1, post
            })

            // User3 is notified of the mention.
            await waitForNotification(mentioned.page, notificationLocator)
            assert.equal(await notificationLocator.count(), 1, `Expected one notification of the mention.`)

            // User2 edits the comment, keeping the mention.
            const postLocator = await openPost(commenter.page, user1, post)
            const commentLocator = commentLib.getCommentById(postLocator, original.id)
            await commentLib.editComment(postLocator, commentLocator)
            await commentLib.getCommentTextbox(commentLib.getEditForm(postLocator)).fill(edited)
            await commentLib.saveCommentEdit(postLocator, commentLocator)

            // Then mentions User3 again in a new comment. Once User3 has
            // been notified of that, the worker has done whatever it was
            // going to do about the edit, which came first.
            const later = await addComment(user2.session, post.id, `${postLib.uniqueText('Hi')} @${user3.fixture.username}, again.`)
            await waitForNotification(mentioned.page, getMentionNotification(mentioned.page, {
                commenter: user2, comment: later.content, postAuthor: user1, post
            }))

            // User3 has still only been notified of the first mention once.
            assert.equal(await notificationLocator.count(), 1, `Expected the edit not to notify User3 again.`)
        })

        it('As a user, I am notified when I am newly mentioned during a comment edit.', {
            tags: [ 'full-regression' ],
            todo: 'Editing a comment sends no notifications, so a mention added in an edit goes unannounced.'
        }, async function() {
            const intro = postLib.uniqueText('Hi')
            const original = await addComment(user2.session, post.id, `${intro}, no mentions yet.`)
            const edited = `${intro}, now mentioning @${user3.fixture.username}.`
            const mentioned = await openAs('user3')
            const commenter = await openAs('user2')

            // User2 adds a mention of User3 in an edit.
            const postLocator = await openPost(commenter.page, user1, post)
            const commentLocator = commentLib.getCommentById(postLocator, original.id)
            await commentLib.editComment(postLocator, commentLocator)
            await commentLib.getCommentTextbox(commentLib.getEditForm(postLocator)).fill(edited)
            await commentLib.saveCommentEdit(postLocator, commentLocator)

            // User3 is notified: of a mention in the comment. Found by what it
            // quotes, since the bug's fix may word it differently from a
            // mention in a new comment.
            const notificationLocator = getNotifications(mentioned.page, `"${edited.substring(0, 20)}...", on a post by ${user1.fixture.name}`)
            await waitForNotification(mentioned.page, notificationLocator)
            assert.match(await notificationLocator.innerText(), new RegExp(`^${user2.fixture.name} mentioned you in their comment`))
        })
    })

    describe('Drafts', function() {

        it('As a user, my comment edit drafts are saved.', { tags: [ 'full-regression' ] }, async function() {
            const original = await addComment(user2.session, post.id, postLib.uniqueText('Saved before the draft'))
            const draft = postLib.uniqueText('An edit in progress')
            const reader = await openAs('user1')
            const commenter = await openAs('user2')
            const page = commenter.page

            const postLocator = await openPost(page, user1, post)
            const commentLocator = commentLib.getCommentById(postLocator, original.id)
            await commentLib.editComment(postLocator, commentLocator)
            await commentLib.getCommentTextbox(commentLib.getEditForm(postLocator)).fill(draft)

            // Reload: the edit is still open, with the draft in it.
            await page.reload()
            await postLib.waitForPermalinkPage(page)
            await assertEditing(postLocator, draft)
            assert.equal(await commentLocator.count(), 0, `Expected the edit in the comment's place.`)

            // Navigate away and back: the same.
            await followHeaderLink(page, 'Friends')
            await page.waitForURL('/friends')
            await page.goBack()
            await page.waitForURL((url) => url.pathname === permalinkOf(user1, post))
            await postLib.waitForPermalinkPage(page)
            await assertEditing(postLocator, draft)

            // User1 sees the comment as it's saved, without the draft.
            const theirPostLocator = await openPost(reader.page, user1, post)
            await assertComment(theirPostLocator, original.id, original.content)
            assert.equal(await theirPostLocator.getByText(draft).count(), 0)

            // User2 saves it: the comment shows the edit, for both.
            await commentLib.saveCommentEdit(postLocator, commentLocator)
            await assertComment(postLocator, original.id, draft)

            await reader.page.reload()
            await postLib.waitForPermalinkPage(reader.page)
            await assertComment(theirPostLocator, original.id, draft)
            assert.equal(await theirPostLocator.getByText(original.content).count(), 0)
        })

        it('As a user, my comment edit drafts are deleted when I log out.', { tags: [ 'full-regression' ] }, async function() {
            const original = await addComment(user2.session, post.id, postLib.uniqueText('Saved before the lost draft'))
            const draft = postLib.uniqueText('An edit to lose')
            // Its own session, since logging out ends it.
            const { page, fixture } = await openAs('user2', { fresh: true })

            const postLocator = await openPost(page, user1, post)
            const commentLocator = commentLib.getCommentById(postLocator, original.id)
            await commentLib.editComment(postLocator, commentLocator)
            await commentLib.getCommentTextbox(commentLib.getEditForm(postLocator)).fill(draft)

            await logOut(page)
            await logIn(page, fixture)

            // The comment is as it was, with no edit open, and editing it
            // starts from what's saved.
            await openPost(page, user1, post)
            await assertComment(postLocator, original.id, original.content)
            assert.equal(await postLocator.getByText(draft).count(), 0)

            await commentLib.editComment(postLocator, commentLocator)
            await assertEditing(postLocator, original.content)
        })

        it('As a user, I can cancel a comment edit and the draft is deleted.', { tags: [ 'full-regression' ] }, async function() {
            const original = await addComment(user2.session, post.id, postLib.uniqueText('Saved before the cancelled draft'))
            const draft = postLib.uniqueText('An edit to cancel')
            const { page } = await openAs('user2')

            const postLocator = await openPost(page, user1, post)
            const commentLocator = commentLib.getCommentById(postLocator, original.id)
            await commentLib.editComment(postLocator, commentLocator)
            await commentLib.getCommentTextbox(commentLib.getEditForm(postLocator)).fill(draft)

            // Reload: the draft is still there.
            await page.reload()
            await postLib.waitForPermalinkPage(page)
            await assertEditing(postLocator, draft)

            // Cancel it: the comment is as it was, and stays that way after a
            // reload, with no edit open.
            await commentLib.discardCommentForm(commentLib.getEditForm(postLocator))
            await assertComment(postLocator, original.id, original.content)

            await page.reload()
            await postLib.waitForPermalinkPage(page)
            await assertComment(postLocator, original.id, original.content)
            assert.equal(await postLocator.getByText(draft).count(), 0)
        })
    })
})
