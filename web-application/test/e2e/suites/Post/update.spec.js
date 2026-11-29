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
 * Update Post: documentation/testing/test-cases/Post/update.md
 *
 * Every case the integration tests don't cover. The posts each test edits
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
const { getMedia } = require('../../../lib/fixtures/media')

const { startBrowser, stopBrowser, openAs, cleanUp } = require('../../lib/browser')
const { checkSuite } = require('../../lib/suites')
const { openPage, followHeaderLink, logOut, logIn } = require('../../lib/app')
const postLib = require('../../lib/posts')
const mediaLib = require('../../lib/media')

describe('Update Post', function() {

    // API sessions, for setting up and cleaning up.
    let user1 = null
    let user2 = null
    let user3 = null

    before(async function() {
        await startBrowser()

        user1 = await loginAs('user1')
        user2 = await loginAs('user2')
        user3 = await loginAs('user3')

        // User2 is User1's friend; User3 is a stranger.
        await clearRelationship(user1.session, user1.user.id, user2.session, user2.user.id)
        await clearRelationship(user1.session, user1.user.id, user3.session, user3.user.id)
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
        if ( user3 ) await logout(user3.session)
    })

    /**
     * Make a post of `author`'s to edit, through the API: text, and an image
     * or a link if asked for. The link goes at the end of the text, as a
     * person would write it.
     *
     * @param {Object} author Who to post as, as loginAs() returns them:
     * `{ session, user, fixture }`.
     * @param {string} label What the post says, made unique with
     * postLib.uniqueText().
     * @param {Object} [options]
     * @param {string} [options.visibility='private'] 'public' or 'private'.
     * @param {string} [options.image] A media key, such as 'image-1', for an
     * image to attach.
     * @param {Object} [options.link] One of NEWS_LINKS, for a link to add,
     * with its preview.
     *
     * @returns {Promise<Post>}
     */
    const createPostToEdit = async function(author, label, { visibility = 'private', image = null, link = null } = {}) {
        const post = { visibility: visibility, content: postLib.uniqueText(label) }
        if ( image !== null ) {
            post.files = [ (await uploadMedia(author.session, author.user.id, image)).id ]
        }
        if ( link !== null ) {
            post.content = `${post.content} ${link.url}`
            post.linkPreviewId = (await createLinkPreview(author.session, link.url)).id
        }
        return await createPost(author.session, author.user.id, post)
    }

    // Swap the image in the post form for `image` (from getMedia()), and
    // return the new image's File id.
    const changeImage = async function(page, image) {
        await mediaLib.removeDraftFile(mediaLib.getDraftFiles(page).first())
        await mediaLib.attachMedia(page, [ image ])
        const ids = await mediaLib.getDraftFileIds(page)
        assert.equal(ids.length, 1, `Expected only the new image in the post form.`)
        return ids[0]
    }

    // Change the link in the post form: write `text`, with the new link in
    // it, and remove the old link's preview, so the form makes one for the
    // new link.
    const changeLink = async function(page, text, link) {
        await postLib.getPostFormTextbox(page).fill(text)
        await mediaLib.removeLinkPreview(page)
        await mediaLib.waitForLinkPreview(page)
        assert.equal(await mediaLib.getLinkPreviewTitle(mediaLib.getLinkPreview(page)).innerText(), link.title)
    }

    // Assert that `postLocator`, on the page, says `text` and shows the image
    // with File id `imageId`.
    const assertPostWithImage = async function(postLocator, text, imageId) {
        assert.equal(await postLocator.count(), 1, `Expected the post on the page.`)
        assert.equal(await postLib.getPostContent(postLocator).innerText(), text)
        const mediaLocator = mediaLib.getShownMedia(postLocator)
        await mediaLib.waitForMedia(mediaLocator)
        assert.equal(await mediaLib.getFileId(mediaLocator), imageId)
    }

    // Assert that `postLocator`, on the page, says `text` and shows a preview
    // of `link`.
    const assertPostWithLink = async function(postLocator, text, link) {
        assert.equal(await postLocator.count(), 1, `Expected the post on the page.`)
        assert.equal(await postLib.getPostContent(postLocator).innerText(), text)
        const previewLocator = mediaLib.getLinkPreview(postLocator)
        await previewLocator.waitFor()
        assert.equal(await previewLocator.count(), 1, `Expected the post to show one link preview.`)
        assert.equal(await mediaLib.getLinkPreviewTitle(previewLocator).innerText(), link.title)
        assert.equal(await previewLocator.getAttribute('href'), link.url)
    }

    it('As a user, I can edit the text of my post.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const original = await createPostToEdit(user1, 'Before the edit', { image: 'image-1' })
        const [ imageId ] = original.files
        const edited = postLib.uniqueText('After the edit')
        const { page } = await openAs('user1')
        const postLocator = postLib.getPostById(page, original.id)
        const textboxLocator = postLib.getPostFormTextbox(page)

        await openPage(page, '/')
        await postLib.waitForPostList(page)
        await assertPostWithImage(postLocator, original.content, imageId)

        // The form starts with the post's text and image.
        await postLib.editPost(page, postLocator)
        assert.equal(await textboxLocator.inputValue(), original.content)
        assert.deepEqual(await mediaLib.getDraftFileIds(page), [ imageId ])
        await textboxLocator.fill(edited)
        await postLib.saveEdit(page)

        // The post's page shows the edit, with the image still, and so does
        // the feed.
        await postLib.waitForPermalinkPage(page)
        await assertPostWithImage(postLocator, edited, imageId)

        await openPage(page, '/')
        await postLib.waitForPostList(page)
        await assertPostWithImage(postLocator, edited, imageId)
        assert.equal(await page.getByText(original.content).count(), 0)
    })

    describe('Post Editing', function() {

        it('As a user, I can edit a post with an image.', { tags: [ 'full-regression' ] }, async function() {
            const original = await createPostToEdit(user1, 'A post with an image', { image: 'image-1' })
            const cancelled = postLib.uniqueText('An edit to cancel')
            const { page } = await openAs('user1')
            const postLocator = postLib.getPostById(page, original.id)

            await openPage(page, '/')
            await postLib.waitForPostList(page)

            // Change the image and save: the post has the new one.
            await postLib.editPost(page, postLocator)
            const imageId = await changeImage(page, getMedia('image-2'))
            await postLib.saveEdit(page)
            await postLib.waitForPermalinkPage(page)
            await assertPostWithImage(postLocator, original.content, imageId)

            // Change the text and cancel: it isn't changed.
            await postLib.editPost(page, postLocator)
            await postLib.getPostFormTextbox(page).fill(cancelled)
            await postLib.discardPostForm(page)
            await postLib.waitForPermalinkPage(page)
            await assertPostWithImage(postLocator, original.content, imageId)
            assert.equal(await page.getByText(cancelled).count(), 0)

            // Change the image and cancel: it isn't changed either, here or
            // after a reload. (The form doesn't ask before discarding this
            // edit, as it does when the text changes: see cancelPostForm().)
            await postLib.editPost(page, postLocator)
            await changeImage(page, getMedia('image-3'))
            await postLib.cancelPostForm(page)
            await postLib.waitForPermalinkPage(page)
            await assertPostWithImage(postLocator, original.content, imageId)

            await page.reload()
            await postLib.waitForPermalinkPage(page)
            await assertPostWithImage(postLocator, original.content, imageId)
        })

        it('As a user, I can edit a post with a link.', { tags: [ 'full-regression' ] }, async function() {
            const first = NEWS_LINKS.protocols
            const second = NEWS_LINKS.enshittification
            const original = await createPostToEdit(user1, 'A post with a link', { link: first })
            const { page } = await openAs('user1')
            const postLocator = postLib.getPostById(page, original.id)
            const textboxLocator = postLib.getPostFormTextbox(page)

            await openPage(page, '/')
            await postLib.waitForPostList(page)
            await assertPostWithLink(postLocator, original.content, first)

            // Change the text and save: it's updated, with the same link.
            const savedText = `${postLib.uniqueText('An edit to keep')} ${first.url}`
            await postLib.editPost(page, postLocator)
            await textboxLocator.fill(savedText)
            await postLib.saveEdit(page)
            await postLib.waitForPermalinkPage(page)
            await assertPostWithLink(postLocator, savedText, first)

            // Change the link and save: it has the new link's preview.
            const savedLink = `${postLib.uniqueText('A new link')} ${second.url}`
            await postLib.editPost(page, postLocator)
            await changeLink(page, savedLink, second)
            await postLib.saveEdit(page)
            await postLib.waitForPermalinkPage(page)
            await assertPostWithLink(postLocator, savedLink, second)

            // Change the text and cancel: it isn't changed.
            const cancelledText = `${postLib.uniqueText('An edit to cancel')} ${second.url}`
            await postLib.editPost(page, postLocator)
            await textboxLocator.fill(cancelledText)
            await postLib.discardPostForm(page)
            await postLib.waitForPermalinkPage(page)
            await assertPostWithLink(postLocator, savedLink, second)

            // Change the link and cancel: it isn't changed either, here or
            // after a reload.
            await postLib.editPost(page, postLocator)
            await changeLink(page, `${postLib.uniqueText('A link to cancel')} ${first.url}`, first)
            await postLib.discardPostForm(page)
            await postLib.waitForPermalinkPage(page)
            await assertPostWithLink(postLocator, savedLink, second)

            await page.reload()
            await postLib.waitForPermalinkPage(page)
            await assertPostWithLink(postLocator, savedLink, second)
        })

        it('As a user, I can change who can see my post.', { tags: [ 'full-regression' ] }, async function() {
            const original = await createPostToEdit(user1, 'A post to make public')
            const author = await openAs('user1')
            const stranger = await openAs('user3')
            const postLocator = postLib.getPostById(author.page, original.id)

            // It's for friends, and a stranger doesn't see it on User1's
            // profile.
            await openPage(stranger.page, `/${user1.fixture.username}`)
            await postLib.waitForPostList(stranger.page)
            assert.equal(await postLib.getPostById(stranger.page, original.id).count(), 0)

            await openPage(author.page, '/')
            await postLib.waitForPostList(author.page)
            assert.equal(await postLib.getPostVisibility(postLocator).innerText(), 'Friends')

            // Make it public.
            await postLib.editPost(author.page, postLocator)
            assert.equal((await postLib.getFormVisibility(author.page).innerText()).trim(), 'Friends')
            await postLib.chooseVisibility(author.page, 'Public')
            await postLib.saveEdit(author.page)
            await postLib.waitForPermalinkPage(author.page)
            assert.equal(await postLib.getPostVisibility(postLocator).innerText(), 'Public')
            assert.equal(await postLib.getPostContent(postLocator).innerText(), original.content)

            // Now the stranger sees it.
            await openPage(stranger.page, `/${user1.fixture.username}`)
            await postLib.waitForPostList(stranger.page)
            const seenPostLocator = postLib.getPostById(stranger.page, original.id)
            assert.equal(await seenPostLocator.count(), 1, `Expected the post, now public, on User1's profile.`)
            assert.equal(await postLib.getPostContent(seenPostLocator).innerText(), original.content)
        })

        it('As a user, edits to a post I made propagate to shares of that post.', { tags: [ 'full-regression' ] }, async function() {
            const first = NEWS_LINKS.protocols
            const second = NEWS_LINKS.enshittification
            const original = await createPostToEdit(user1, 'A post to share', { visibility: 'public', link: first })
            const sharing = postLib.uniqueText('Sharing my friend\'s post')
            const edited = `${postLib.uniqueText('The shared post, edited')} ${second.url}`

            const author = await openAs('user1')
            const sharer = await openAs('user2')

            // User2 shares the post.
            await openPage(sharer.page, `/${user1.fixture.username}/${original.id}`)
            await postLib.waitForPermalinkPage(sharer.page)
            await postLib.share(sharer.page, postLib.getPostById(sharer.page, original.id), sharing)

            // User1 changes its text and link.
            const postLocator = postLib.getPostById(author.page, original.id)
            await openPage(author.page, '/')
            await postLib.waitForPostList(author.page)
            await postLib.editPost(author.page, postLocator)
            await changeLink(author.page, edited, second)
            await postLib.saveEdit(author.page)
            await postLib.waitForPermalinkPage(author.page)
            await assertPostWithLink(postLocator, edited, second)

            // User2's share still has their own text, and the post it
            // shares shows the edit, with the new link's preview.
            await openPage(sharer.page, '/')
            await postLib.waitForPostList(sharer.page)
            const sharingPostLocator = postLib.getPostByText(sharer.page, sharing)
            assert.equal(await sharingPostLocator.count(), 1, `Expected User2's share in their feed.`)
            assert.equal(await postLib.getPostContent(sharingPostLocator).innerText(), sharing)

            const sharedPostLocator = postLib.getSharedPost(sharingPostLocator)
            await sharedPostLocator.waitFor()
            assert.equal(await sharedPostLocator.getAttribute('id'), original.id)
            await assertPostWithLink(sharedPostLocator, edited, second)
        })

        it('As a user, I can only edit my own posts.', { tags: [ 'full-regression' ] }, async function() {
            const theirs = await createPostToEdit(user1, 'A post of User1\'s')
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
             * 'Edit', and so on.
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
            // edited by them.
            const theirActions = await getActions(page, theirs)
            assert.ok(theirActions.includes('Copy Link'), `Expected the menu to open: it has ${JSON.stringify(theirActions)}.`)
            assert.ok( ! theirActions.includes('Edit'), `Expected no Edit on someone else's post: ${JSON.stringify(theirActions)}.`)

            // Their own can.
            const myActions = await getActions(page, mine)
            assert.ok(myActions.includes('Edit'), `Expected Edit on one's own post: ${JSON.stringify(myActions)}.`)
        })
    })

    describe('Post Edit Drafts', function() {

        it('As a user, my edit draft of a post with an image is saved across reloads.', { tags: [ 'full-regression' ] }, async function() {
            const original = await createPostToEdit(user1, 'Saved before the draft', { image: 'image-1' })
            const [ originalImageId ] = original.files
            const draft = postLib.uniqueText('An edit in progress')
            const window = await openAs('user1')
            let page = window.page
            let postLocator = postLib.getPostById(page, original.id)

            await openPage(page, '/')
            await postLib.waitForPostList(page)
            await postLib.editPost(page, postLocator)
            await postLib.getPostFormTextbox(page).fill(draft)
            const draftImageId = await changeImage(page, getMedia('image-2'))

            /**
             * Assert that editing the post again picks up the draft: its
             * text and image.
             *
             * @param {Page} page
             * @param {string} draft The draft's text.
             * @param {string} imageId The File id of the draft's image.
             *
             * @returns {Promise<void>}
             */
            const assertDraft = async function(page, draft, imageId) {
                assert.equal(await postLib.getPostFormTextbox(page).inputValue(), draft)
                assert.deepEqual(await mediaLib.getDraftFileIds(page), [ imageId ])
            }

            // Navigate away from the feed and back. The post is unchanged,
            // but editing it again picks up the draft.
            await followHeaderLink(page, 'Friends')
            await page.waitForURL('/friends')
            await followHeaderLink(page, 'Feeds')
            await postLib.waitForPostList(page)
            await assertPostWithImage(postLocator, original.content, originalImageId)

            await postLib.editPost(page, postLocator)
            await assertDraft(page, draft, draftImageId)

            // Close the window, open a new one and load the feed: the same.
            await page.close()
            page = await window.context.newPage()
            postLocator = postLib.getPostById(page, original.id)
            await openPage(page, '/')
            await postLib.waitForPostList(page)
            await assertPostWithImage(postLocator, original.content, originalImageId)

            await postLib.editPost(page, postLocator)
            await assertDraft(page, draft, draftImageId)

            // Post the draft: the post is updated, text and image.
            await postLib.saveEdit(page)
            await postLib.waitForPermalinkPage(page)
            await assertPostWithImage(postLocator, draft, draftImageId)
            assert.equal(await page.getByText(original.content).count(), 0)
        })

        it('As a user, my edit draft of a post with an image is cleared when I log out.', { tags: [ 'full-regression' ] }, async function() {
            const original = await createPostToEdit(user1, 'Saved before the lost draft', { image: 'image-1' })
            const [ originalImageId ] = original.files
            const draft = postLib.uniqueText('An edit to lose')
            // Its own session, since logging out ends it.
            const { page, fixture } = await openAs('user1', { fresh: true })
            const postLocator = postLib.getPostById(page, original.id)

            await openPage(page, '/')
            await postLib.waitForPostList(page)
            await postLib.editPost(page, postLocator)
            await postLib.getPostFormTextbox(page).fill(draft)
            await changeImage(page, getMedia('image-2'))
            await followHeaderLink(page, 'Feeds')
            await postLib.waitForPostList(page)

            await logOut(page)
            await logIn(page, fixture)
            await openPage(page, '/')

            // The post is unchanged, and editing it starts from what's
            // saved, not the draft.
            await postLib.waitForPostList(page)
            await assertPostWithImage(postLocator, original.content, originalImageId)

            await postLib.editPost(page, postLocator)
            assert.equal(await postLib.getPostFormTextbox(page).inputValue(), original.content)
            assert.deepEqual(await mediaLib.getDraftFileIds(page), [ originalImageId ])
        })

        it('As a user, my edit draft of a post with a link is saved across reloads.', { tags: [ 'full-regression' ] }, async function() {
            const first = NEWS_LINKS.protocols
            const second = NEWS_LINKS.enshittification
            const original = await createPostToEdit(user1, 'Saved before the link draft', { link: first })
            const draft = `${postLib.uniqueText('A link edit in progress')} ${second.url}`
            const window = await openAs('user1')
            let page = window.page
            let postLocator = postLib.getPostById(page, original.id)

            await openPage(page, '/')
            await postLib.waitForPostList(page)
            await postLib.editPost(page, postLocator)
            await changeLink(page, draft, second)

            /**
             * Assert that editing the post again picks up the draft: its
             * text and link.
             *
             * @param {Page} page
             * @param {string} draft The draft's text.
             * @param {Object} link The draft's link, from NEWS_LINKS: its
             * `url` and `title`.
             *
             * @returns {Promise<void>}
             */
            const assertDraft = async function(page, draft, link) {
                assert.equal(await postLib.getPostFormTextbox(page).inputValue(), draft)
                await mediaLib.waitForLinkPreview(page)
                assert.equal(await mediaLib.getLinkPreviewTitle(mediaLib.getLinkPreview(page)).innerText(), link.title)
            }

            // Navigate away from the feed and back.
            await followHeaderLink(page, 'Friends')
            await page.waitForURL('/friends')
            await followHeaderLink(page, 'Feeds')
            await postLib.waitForPostList(page)
            await assertPostWithLink(postLocator, original.content, first)

            await postLib.editPost(page, postLocator)
            await assertDraft(page, draft, second)

            // Close the window, open a new one and load the feed.
            await page.close()
            page = await window.context.newPage()
            postLocator = postLib.getPostById(page, original.id)
            await openPage(page, '/')
            await postLib.waitForPostList(page)
            await assertPostWithLink(postLocator, original.content, first)

            await postLib.editPost(page, postLocator)
            await assertDraft(page, draft, second)

            // Post the draft: the post is updated, text and link.
            await postLib.saveEdit(page)
            await postLib.waitForPermalinkPage(page)
            await assertPostWithLink(postLocator, draft, second)
        })

        it('As a user, my edit draft of a post with a link is cleared when I log out.', { tags: [ 'full-regression' ] }, async function() {
            const first = NEWS_LINKS.protocols
            const second = NEWS_LINKS.enshittification
            const original = await createPostToEdit(user1, 'Saved before the lost link draft', { link: first })
            // Its own session, since logging out ends it.
            const { page, fixture } = await openAs('user1', { fresh: true })
            const postLocator = postLib.getPostById(page, original.id)

            await openPage(page, '/')
            await postLib.waitForPostList(page)
            await postLib.editPost(page, postLocator)
            await changeLink(page, `${postLib.uniqueText('A link edit to lose')} ${second.url}`, second)
            await followHeaderLink(page, 'Feeds')
            await postLib.waitForPostList(page)

            await logOut(page)
            await logIn(page, fixture)
            await openPage(page, '/')

            // The post is unchanged, and editing it starts from what's
            // saved: its text and link.
            await postLib.waitForPostList(page)
            await assertPostWithLink(postLocator, original.content, first)

            await postLib.editPost(page, postLocator)
            assert.equal(await postLib.getPostFormTextbox(page).inputValue(), original.content)
            await mediaLib.waitForLinkPreview(page)
            assert.equal(await mediaLib.getLinkPreviewTitle(mediaLib.getLinkPreview(page)).innerText(), first.title)
        })
    })
})
