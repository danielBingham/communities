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
 * Delete Post: documentation/testing/test-cases/Post/delete.md
 *
 * Every case the integration tests don't cover. The posts each test deletes
 * are made through the API, with their images (../../../lib/files.js) and
 * link previews (../../../lib/linkPreviews.js).
 *
 * Each test is tagged with every suite it's in (see ../../lib/suites.js):
 * all of them 'full-regression', and the Smoke Test's cases 'smoke-test'
 * too.
 ******************************************************************************/

const { describe, it, before, after, afterEach } = require('node:test')
const assert = require('node:assert/strict')

const { loginAs, logout } = require('../../../lib/authentication')
const { createPost, deleteAllPostsForUser } = require('../../../lib/posts')
const { makeFriends, clearRelationship } = require('../../../lib/relationships')
const { uploadMedia } = require('../../../lib/files')
const { createLinkPreview, NEWS_LINKS } = require('../../../lib/linkPreviews')

const { startBrowser, stopBrowser, openAs, cleanUp } = require('../../lib/browser')
const { checkSuite } = require('../../lib/suites')
const { openPage } = require('../../lib/app')
const postLib = require('../../lib/posts')
const mediaLib = require('../../lib/media')

describe('Delete Post', function() {

    // API sessions, for setting up and cleaning up.
    let user1 = null
    let user2 = null

    before(async function() {
        await startBrowser()

        user1 = await loginAs('user1')
        user2 = await loginAs('user2')

        // User2 is User1's friend.
        await clearRelationship(user1.session, user1.user.id, user2.session, user2.user.id)
        await makeFriends(user1.session, user1.user.id, user2.session, user2.user.id)

        await deleteAllPostsForUser(user1.session, user1.user.id)
        await deleteAllPostsForUser(user2.session, user2.user.id)
    })

    afterEach(async function(t) {
        await cleanUp(t)
        checkSuite(t)
    })

    after(async function() {
        await stopBrowser()

        if ( user1 ) {
            await deleteAllPostsForUser(user1.session, user1.user.id)
            await deleteAllPostsForUser(user2.session, user2.user.id)
            await clearRelationship(user1.session, user1.user.id, user2.session, user2.user.id)
            await logout(user1.session)
        }
        if ( user2 ) await logout(user2.session)
    })

    /**
     * Make a post of `author`'s to delete, through the API, with an image or
     * a link.
     *
     * @param {Object} author Who to post as, as loginAs() returns them:
     * `{ session, user, fixture }`.
     * @param {string} label What the post says, made unique with
     * postLib.uniqueText().
     * @param {Object} options
     * @param {string} options.visibility 'public' or 'private'.
     * @param {string} [options.image] A media key, for an image to attach.
     * @param {Object} [options.link] One of NEWS_LINKS, for a link to add,
     * with its preview.
     *
     * @returns {Promise<Post>} The post, with its `permalink`.
     */
    const createPostToDelete = async function(author, label, { visibility, image = null, link = null }) {
        const submission = { visibility: visibility, content: postLib.uniqueText(label) }
        if ( image !== null ) {
            submission.files = [ (await uploadMedia(author.session, author.user.id, image)).id ]
        }
        if ( link !== null ) {
            submission.content = `${submission.content} ${link.url}`
            submission.linkPreviewId = (await createLinkPreview(author.session, link.url)).id
        }
        const post = await createPost(author.session, author.user.id, submission)
        return { ...post, permalink: `/${author.fixture.username}/${post.id}` }
    }

    /**
     * As a friend of its author's, open `post`, and check it's there with its
     * image or link preview before doing anything to it.
     *
     * @param {Page} page A window of the author's friend.
     * @param {Post} post A post from createPostToDelete().
     *
     * @returns {Promise<Locator>} The post, as the page shows it.
     */
    const openAsFriend = async function(page, post) {
        await openPage(page, post.permalink)
        await postLib.waitForPermalinkPage(page)
        const postLocator = postLib.getPostById(page, post.id)
        assert.equal(await postLocator.count(), 1, `Expected the author's friend to see the post.`)
        assert.equal(await postLib.getPostContent(postLocator).innerText(), post.content)
        if ( post.files.length > 0 ) {
            const mediaLocator = mediaLib.getShownMedia(postLocator)
            await mediaLib.waitForMedia(mediaLocator)
            assert.equal(await mediaLib.getFileId(mediaLocator), post.files[0])
        }
        if ( post.linkPreviewId ) {
            await mediaLib.getLinkPreview(postLocator).waitFor()
            assert.equal(await mediaLib.getLinkPreview(postLocator).count(), 1, `Expected the post's link preview.`)
        }
        return postLocator
    }

    /**
     * As its author, delete `post` from the feed.
     *
     * @param {Page} page A window of the post's author.
     * @param {Post} post
     *
     * @returns {Promise<void>}
     */
    const deleteFromFeed = async function(page, post) {
        await openPage(page, '/')
        await postLib.waitForPostList(page)
        await postLib.deletePost(page, postLib.getPostById(page, post.id))
    }

    /**
     * Assert that `post`'s permalink, opened on `page`, shows the 404 and
     * nothing of the post.
     *
     * @param {Page} page
     * @param {Post} post A post from createPostToDelete().
     *
     * @returns {Promise<void>}
     */
    const assertGone = async function(page, post) {
        await openPage(page, post.permalink)
        await postLib.waitForPermalinkPage(page)
        assert.equal(await postLib.getPostNotFoundError(page).isVisible(), true, `Expected the 404 on the deleted post's permalink.`)
        assert.equal(await postLib.getPostById(page, post.id).count(), 0)
        assert.equal(await page.getByText(post.content).count(), 0)
    }

    /**
     * Delete `post`, a private post, once `friend` has commented on it and
     * reacted to it: it's gone from the author's feed, and from its
     * permalink for both.
     *
     * @param {Object} author A window of the post's author, from openAs().
     * @param {Object} friend A window of a friend of theirs, from openAs().
     * @param {Post} post A post from createPostToDelete().
     *
     * @returns {Promise<void>}
     */
    const deletePrivatePost = async function(author, friend, post) {
        // The friend comments and reacts.
        const friendsPostLocator = await openAsFriend(friend.page, post)
        await postLib.react(friendsPostLocator, 'Like')
        await postLib.comment(friendsPostLocator, postLib.uniqueText('A comment on a doomed post'))

        // The author deletes it: it's gone from their feed, and its
        // permalink shows the 404.
        await deleteFromFeed(author.page, post)
        await openPage(author.page, '/')
        await postLib.waitForPostList(author.page)
        assert.equal(await postLib.getPostById(author.page, post.id).count(), 0)
        assert.equal(await author.page.getByText(post.content).count(), 0)
        await assertGone(author.page, post)

        // Gone for the friend too.
        await assertGone(friend.page, post)
    }

    /**
     * Delete `post`, a public post, once `friend` has commented on it,
     * reacted to it and shared it: it's gone from its permalink for both,
     * and from the friend's share, which stays, with the friend's own text.
     *
     * @param {Object} author A window of the post's author, from openAs().
     * @param {Object} friend A window of a friend of theirs, from openAs().
     * @param {Post} post A post from createPostToDelete().
     *
     * @returns {Promise<void>}
     */
    const deleteSharedPost = async function(author, friend, post) {
        const sharing = postLib.uniqueText('Sharing a doomed post')

        // The friend comments, reacts and shares.
        const friendsPostLocator = await openAsFriend(friend.page, post)
        await postLib.react(friendsPostLocator, 'Like')
        await postLib.comment(friendsPostLocator, postLib.uniqueText('A comment on a doomed post'))
        await postLib.share(friend.page, friendsPostLocator, sharing)

        // The share, on the friend's feed, shows the post, until the author
        // deletes it.
        await openPage(friend.page, '/')
        await postLib.waitForPostList(friend.page)
        const sharingPostLocator = postLib.getPostByText(friend.page, sharing)
        assert.equal(await sharingPostLocator.count(), 1, `Expected the friend's share in their feed.`)
        await postLib.getSharedPost(sharingPostLocator).waitFor()
        assert.equal(await postLib.getSharedPost(sharingPostLocator).getAttribute('id'), post.id)

        await deleteFromFeed(author.page, post)
        await assertGone(author.page, post)
        await assertGone(friend.page, post)

        // The share no longer shows it. The share itself is the friend's
        // post, and stays, with their own text.
        await openPage(friend.page, '/')
        await postLib.waitForPostList(friend.page)
        assert.equal(await sharingPostLocator.count(), 1, `Expected the friend's share to stay in their feed.`)
        assert.equal(await postLib.getPostContent(sharingPostLocator).innerText(), sharing)
        assert.equal(await postLib.getSharedPost(sharingPostLocator).count(), 0, `Expected the friend's share to no longer show the deleted post.`)
        assert.equal(await friend.page.getByText(post.content).count(), 0)
    }

    it('As a user, I can delete a private post with an image.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const post = await createPostToDelete(user1, 'A private post with an image to delete', {
            visibility: 'private',
            image: 'image-1'
        })
        const author = await openAs('user1')
        const friend = await openAs('user2')
        await deletePrivatePost(author, friend, post)
    })

    it('As a user, I can delete a private post with a link.', { tags: [ 'full-regression' ] }, async function() {
        const post = await createPostToDelete(user1, 'A private post with a link to delete', {
            visibility: 'private',
            link: NEWS_LINKS.protocols
        })
        const author = await openAs('user1')
        const friend = await openAs('user2')
        await deletePrivatePost(author, friend, post)
    })

    it('As a user, I can delete a public post with an image that has been shared.', { tags: [ 'full-regression' ] }, async function() {
        const post = await createPostToDelete(user1, 'A public post with an image to share and delete', {
            visibility: 'public',
            image: 'image-1'
        })
        const author = await openAs('user1')
        const friend = await openAs('user2')
        await deleteSharedPost(author, friend, post)
    })

    it('As a user, I can delete a public post with a link that has been shared.', { tags: [ 'full-regression' ] }, async function() {
        const post = await createPostToDelete(user1, 'A public post with a link to share and delete', {
            visibility: 'public',
            link: NEWS_LINKS.protocols
        })
        const author = await openAs('user1')
        const friend = await openAs('user2')
        await deleteSharedPost(author, friend, post)
    })

    it(`As a user, I'm asked to confirm before a post is deleted.`, { tags: [ 'full-regression' ] }, async function() {
        const kept = await createPostToDelete(user1, 'A post that stays', { visibility: 'private' })
        const { page } = await openAs('user1')
        const postLocator = postLib.getPostById(page, kept.id)
        const questionLocator = page.getByRole('alertdialog').filter({ hasText: 'Are you sure you want to delete this post?' })

        await openPage(page, '/')
        await postLib.waitForPostList(page)
        await postLib.choosePostAction(postLocator, 'Delete')

        // It asks. Cancel: the post stays, here and after a reload.
        await questionLocator.waitFor()
        assert.equal(await questionLocator.isVisible(), true, `Expected to be asked whether to delete the post.`)
        await questionLocator.getByRole('button', { name: 'Cancel', exact: true }).click()
        await questionLocator.waitFor({ state: 'detached' })
        assert.equal(await postLocator.count(), 1, `Expected the post to stay.`)
        assert.equal(await postLib.getPostContent(postLocator).innerText(), kept.content)

        await page.reload()
        await postLib.waitForPostList(page)
        assert.equal(await postLocator.count(), 1, `Expected the post to stay after a reload.`)
        assert.equal(await postLib.getPostContent(postLocator).innerText(), kept.content)
    })

    it('As a user, I can only delete my own posts.', { tags: [ 'full-regression' ] }, async function() {
        const theirs = await createPostToDelete(user1, 'A post of User1\'s', { visibility: 'private' })
        const mine = await createPost(user2.session, user2.user.id, {
            visibility: 'private',
            content: postLib.uniqueText('A post of User2\'s')
        })
        const { page } = await openAs('user2')

        /**
         * Open the feed in `page`, open the menu of `post` on it, and get
         * what's in it.
         *
         * @param {Page} page A window of the user whose menu to check.
         * @param {Post} post A post in their feed.
         *
         * @returns {Promise<string[]>} The menu's items: 'Copy Link',
         * 'Delete', and so on.
         */
        const getActions = async function(page, post) {
            await openPage(page, '/')
            await postLib.waitForPostList(page)
            const postLocator = postLib.getPostById(page, post.id)
            assert.equal(await postLocator.count(), 1, `Expected Post(${post.id}) on the feed.`)
            await postLib.openPostMenu(postLocator)
            return (await postLib.getPostMenuItems(postLocator).allInnerTexts()).map((item) => item.trim())
        }

        // User1's post, which User2 can see as their friend, can't be
        // deleted by them.
        const theirActions = await getActions(page, theirs)
        assert.ok(theirActions.includes('Copy Link'), `Expected the menu to open: it has ${JSON.stringify(theirActions)}.`)
        assert.ok( ! theirActions.includes('Delete'), `Expected no Delete on someone else's post: ${JSON.stringify(theirActions)}.`)

        // Their own can.
        const myActions = await getActions(page, mine)
        assert.ok(myActions.includes('Delete'), `Expected Delete on one's own post: ${JSON.stringify(myActions)}.`)
    })
})
