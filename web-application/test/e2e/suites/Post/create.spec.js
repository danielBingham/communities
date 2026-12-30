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
 * Create Post: documentation/testing/test-cases/Post/create/
 *
 * Every case but the YouTube ones, which would depend on YouTube, and the
 * ones the integration tests cover. The links are to the Communities News
 * posts in ../../../lib/linkPreviews.js, and the media are the files in
 * ../../../lib/fixtures/assets.
 *
 * Each test is tagged with every suite it's in (see ../../lib/suites.js):
 * all of them 'full-regression', and the Smoke Test's cases 'smoke-test'
 * too.
 ******************************************************************************/

const { describe, it, before, after, afterEach } = require('node:test')
const assert = require('node:assert/strict')

const { loginAs } = require('../../../lib/authentication')
const { createSuiteUsers, deleteSuiteUsers, createTestUsers } = require('../../../lib/testUsers')
const { createPost } = require('../../../lib/posts')
const { makeFriends } = require('../../../lib/relationships')
const { setUserSettings } = require('../../../lib/users')
const { NEWS_LINKS } = require('../../../lib/linkPreviews')
const { getMedia, getCorruptedMedia } = require('../../../lib/fixtures/media')

const config = require('../../lib/config')
const { startBrowser, stopBrowser, openAs, cleanUp } = require('../../lib/browser')
const { checkSuite } = require('../../lib/suites')
const { getNotificationsButton, openPage, followHeaderLink, logOut, logIn } = require('../../lib/app')
const postLib = require('../../lib/posts')
const mediaLib = require('../../lib/media')
const { eventually } = require('../../lib/wait')

// Processing scales images and videos down to this width for posts.
const PROCESSED_WIDTH = 650

describe('Create Post', function() {

    // API sessions, for setting up and cleaning up. The tests themselves act
    // in the browser.
    let user1 = null
    let user2 = null

    before(async function() {
        await startBrowser()

        await createSuiteUsers({
            'user1': { name: 'Test User1' },
            'user2': { name: 'Test User2' },
            'user3': { name: 'Test User3' }
        })

        user1 = await loginAs('user1')
        user2 = await loginAs('user2')

        // User1 has a friend to mention, User2, and User3 is a stranger.
        await makeFriends(user1.session, user1.user.id, user2.session, user2.user.id)
    })

    afterEach(async function(t) {
        await cleanUp(t)
        checkSuite(t)
    })

    after(async function() {
        await stopBrowser()
        await deleteSuiteUsers()
    })

    // Write `text` in the post form, attach `files` (from getMedia()), and
    // post it from the feed. Returns the post, on the feed.
    const postFromFeed = async function(page, text, files = []) {
        await openPage(page, '/')
        await postLib.openPostForm(page)
        await postLib.getPostFormTextbox(page).fill(text)
        if ( files.length > 0 ) {
            await mediaLib.attachMedia(page, files)
        }
        await postLib.submitPost(page, '/')
        await postLib.waitForPostList(page)
        return postLib.getPostByText(page, text)
    }

    // The ids of the Files a post's gallery shows, in order, read by paging
    // through it. Each image is loaded before it's read, and the gallery is
    // left on the last.
    const getGalleryFileIds = async function(postLocator) {
        await mediaLib.getGalleryPosition(postLocator).waitFor()
        const total = Number((await mediaLib.getGalleryPosition(postLocator).innerText()).split(' / ')[1])
        const ids = []
        for (let index = 1; index <= total; index++) {
            await eventually(async () => assert.equal(await mediaLib.getGalleryPosition(postLocator).innerText(), `${index} / ${total}`))
            await mediaLib.waitForMedia(mediaLib.getShownMedia(postLocator))
            ids.push(await mediaLib.getFileId(mediaLib.getShownMedia(postLocator)))
            if ( index < total ) {
                await mediaLib.getNextItemButton(postLocator).click()
            }
        }
        return ids
    }

    it('As a user, I should be able to make a post.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const { page } = await openAs('user1')
        const text = postLib.uniqueText('A post from the feed')

        await openPage(page, '/')
        await postLib.openPostForm(page)
        await postLib.getPostFormTextbox(page).fill(text)
        await postLib.submitPost(page, '/')

        // Back on the feed, with the post, by User1.
        assert.equal(new URL(page.url()).pathname, '/')
        await postLib.waitForPostList(page)
        const postLocator = postLib.getPostByText(page, text)
        assert.equal(await postLocator.count(), 1, `Expected the post on the feed.`)
        assert.equal(await postLib.getPostContent(postLocator).innerText(), text)
        assert.equal(await postLocator.getByRole('link', { name: user1.fixture.name, exact: true }).getAttribute('href'),
            `/${user1.fixture.username}`)
    })

    it('As a user, I should get a preview generated for the first link added in the post body.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const { page, context } = await openAs('user1')
        const first = NEWS_LINKS.protocols
        const second = NEWS_LINKS.enshittification
        const intro = postLib.uniqueText('A post with a link')
        const textboxLocator = postLib.getPostFormTextbox(page)
        const previewLocator = mediaLib.getLinkPreview(page)

        await openPage(page, '/')
        await postLib.openPostForm(page)
        await textboxLocator.fill(`${intro} ${first.url}`)

        // The link gets a preview, and the form stops offering to attach
        // images and videos.
        await mediaLib.waitForLinkPreview(page)
        assert.equal(await previewLocator.count(), 1, `Expected one link preview.`)
        assert.equal(await mediaLib.getLinkPreviewTitle(previewLocator).innerText(), first.title)
        assert.equal(await mediaLib.getLinkPreviewSite(previewLocator).innerText(), first.siteName)
        assert.equal(await previewLocator.getAttribute('href'), first.url)
        assert.equal(await mediaLib.getAddImageButton(page).count(), 0)
        assert.equal(await mediaLib.getAddVideoButton(page).count(), 0)

        // Remove it: it's gone, and images and videos can be attached again.
        await mediaLib.removeLinkPreview(page)
        assert.equal(await previewLocator.count(), 0)
        assert.equal(await mediaLib.getAddImageButton(page).isVisible(), true)
        assert.equal(await mediaLib.getAddVideoButton(page).isVisible(), true)

        // Add another link: it gets the preview, since the first was
        // removed.
        const text = `${intro} ${first.url} and ${second.url}`
        await textboxLocator.fill(text)
        await mediaLib.waitForLinkPreview(page)
        assert.equal(await previewLocator.count(), 1, `Expected one link preview.`)
        assert.equal(await mediaLib.getLinkPreviewTitle(previewLocator).innerText(), second.title)
        assert.equal(await previewLocator.getAttribute('href'), second.url)

        // Post it: the post shows the second link's preview.
        await postLib.submitPost(page, '/')
        await postLib.waitForPostList(page)
        const postLocator = postLib.getPostByText(page, intro)
        assert.equal(await postLocator.count(), 1, `Expected the post on the feed.`)
        assert.equal(await postLib.getPostContent(postLocator).innerText(), text)

        const postedPreviewLocator = mediaLib.getLinkPreview(postLocator)
        await postedPreviewLocator.waitFor()
        assert.equal(await postedPreviewLocator.count(), 1, `Expected the post to show one link preview.`)
        assert.equal(await mediaLib.getLinkPreviewTitle(postedPreviewLocator).innerText(), second.title)
        assert.equal(await mediaLib.getLinkPreviewSite(postedPreviewLocator).innerText(), second.siteName)
        assert.equal(await postedPreviewLocator.getAttribute('href'), second.url)

        // Clicking it opens the link in a new tab. The link is on
        // production, which the windows don't let the page reach (see
        // ../../lib/browser.js), so the tab goes no further than asking for
        // it: the request is what's checked.
        const [ tab, request ] = await Promise.all([
            context.waitForEvent('page'),
            context.waitForEvent('request', (request) => request.url() === second.url),
            postedPreviewLocator.click()
        ])
        assert.notEqual(tab, page, `Expected the link to open in a new tab.`)
        assert.equal(request.isNavigationRequest(), true, `Expected the new tab to open the link.`)
        assert.equal(new URL(page.url()).pathname, '/', `Expected the feed to stay open.`)
    })

    it('As a user, I should be able to make a post and attach one or more images.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const { page } = await openAs('user1')
        const images = [ getMedia('image-1'), getMedia('image-2'), getMedia('image-3') ]
        const text = postLib.uniqueText('A post with three images')

        await openPage(page, '/')
        await postLib.openPostForm(page)
        await postLib.getPostFormTextbox(page).fill(text)

        // One image: it's uploaded and processed (scaled down to the width
        // posts show) before it's shown.
        await mediaLib.attachMedia(page, [ images[0] ])
        assert.equal(await mediaLib.getDraftFiles(page).count(), 1)
        const firstDraftFileLocator = mediaLib.getDraftFile(page, images[0].name)
        assert.equal(await firstDraftFileLocator.count(), 1, `Expected ${images[0].name} in the post form.`)
        assert.equal((await mediaLib.getMediaSize(mediaLib.getMediaIn(firstDraftFileLocator))).width, PROCESSED_WIDTH)

        // Two more at once: the same, after the first.
        await mediaLib.attachMedia(page, images.slice(1))
        assert.equal(await mediaLib.getDraftFiles(page).count(), 3)
        for (const [ index, image ] of images.entries()) {
            const draftFileLocator = mediaLib.getDraftFiles(page).nth(index)
            assert.equal(await mediaLib.getDraftFile(page, image.name).getAttribute('id'), await draftFileLocator.getAttribute('id'),
                `Expected ${image.name} to be attachment ${index + 1}.`)
            assert.equal((await mediaLib.getMediaSize(mediaLib.getMediaIn(draftFileLocator))).width, PROCESSED_WIDTH)
        }
        const ids = await mediaLib.getDraftFileIds(page)

        // Post it: the post has a gallery of the three, in the order they
        // were added.
        await postLib.submitPost(page, '/')
        await postLib.waitForPostList(page)
        const postLocator = postLib.getPostByText(page, text)
        assert.equal(await postLocator.count(), 1, `Expected the post on the feed.`)
        assert.equal(await postLib.getPostContent(postLocator).innerText(), text)
        assert.equal(await mediaLib.getGallery(postLocator).count(), 1, `Expected the post to have a gallery.`)
        assert.deepEqual(await getGalleryFileIds(postLocator), ids)
        assert.equal((await mediaLib.getMediaSize(mediaLib.getShownMedia(postLocator))).width, PROCESSED_WIDTH)
    })

    it('As a user, I should be able to attach a video to a post.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const { page } = await openAs('user1')
        const video = getMedia('video')
        const text = postLib.uniqueText('A post with a video')

        await openPage(page, '/')
        await postLib.openPostForm(page)
        await postLib.getPostFormTextbox(page).fill(text)

        // The video is uploaded and processed (scaled down to the width
        // posts show), then shown in a player.
        await mediaLib.attachMedia(page, [ video ])
        const draftFileLocator = mediaLib.getDraftFile(page, video.name)
        assert.equal(await draftFileLocator.count(), 1, `Expected ${video.name} in the post form.`)
        assert.equal(await mediaLib.getPlayVideoButton(draftFileLocator).isVisible(), true)
        const playerLocator = draftFileLocator.locator('video')
        assert.equal((await mediaLib.getMediaSize(playerLocator)).width, PROCESSED_WIDTH)
        const [ id ] = await mediaLib.getDraftFileIds(page)

        // It plays.
        await mediaLib.playVideo(draftFileLocator)
        const started = (await mediaLib.getPlayback(playerLocator)).currentTime
        await eventually(async () => {
            const playback = await mediaLib.getPlayback(playerLocator)
            assert.equal(playback.error, null)
            assert.equal(playback.paused, false)
            assert.ok(playback.currentTime >= started + 1, `Expected the video to keep playing: it's at ${playback.currentTime}s.`)
        })

        // Post it: the post shows the video, which plays.
        await postLib.submitPost(page, '/')
        await postLib.waitForPostList(page)
        const postLocator = postLib.getPostByText(page, text)
        assert.equal(await postLocator.count(), 1, `Expected the post on the feed.`)
        assert.equal(await postLib.getPostContent(postLocator).innerText(), text)
        const mediaLocator = mediaLib.getShownMedia(postLocator)
        await mediaLib.waitForMedia(mediaLocator)
        assert.equal(await mediaLib.getFileId(mediaLocator), id)

        await mediaLib.playVideo(postLocator)
        await eventually(async () => {
            const playback = await mediaLib.getPlayback(mediaLocator)
            assert.equal(playback.error, null)
            assert.equal(playback.paused, false)
            assert.ok(playback.currentTime >= 1, `Expected the video to keep playing: it's at ${playback.currentTime}s.`)
        })
        assert.equal((await mediaLib.getMediaSize(mediaLocator)).width, PROCESSED_WIDTH)
    })

    it('As a user, I should be able to mention my friends in a post.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const { page } = await openAs('user1')
        const friend = user2.fixture
        const text = postLib.uniqueText('Mentioning a friend')

        await openPage(page, '/')
        await postLib.openPostForm(page)

        const textboxLocator = postLib.getPostFormTextbox(page)
        const suggestionsLocator = page.getByRole('listbox', { name: 'User suggestions' })

        await textboxLocator.pressSequentially(`${text}: `)

        // Start a mention with part of the friend's name. Only friends are
        // suggested: User3's name matches too, but they're a stranger.
        await textboxLocator.pressSequentially('@Test Us')
        await suggestionsLocator.getByRole('option').first().waitFor()
        assert.deepEqual(await suggestionsLocator.getByRole('option').allInnerTexts(), [ friend.name ])

        // Select it: the mention is completed with the friend's username.
        await textboxLocator.press('Enter')
        await eventually(async () => assert.equal(await suggestionsLocator.isVisible(), false,
            `Expected the suggestions to close once one was chosen.`))
        assert.equal(await textboxLocator.inputValue(), `${text}: @${friend.username} `)

        // Start another with the friend's username, and finish typing it
        // without choosing the suggestion. Pausing before the last
        // character, as a person would, lets the suggestions catch up:
        // the list only closes when they include the username typed.
        await textboxLocator.pressSequentially(`and @${friend.username.slice(0, -1)}`)
        await suggestionsLocator.getByRole('option').first().waitFor()
        assert.deepEqual(await suggestionsLocator.getByRole('option').allInnerTexts(), [ friend.name ])

        await textboxLocator.pressSequentially(friend.username.slice(-1))
        await eventually(async () => assert.equal(await suggestionsLocator.isVisible(), false,
            `Expected the suggestions to close once the username was typed in full.`))
        assert.equal(await textboxLocator.inputValue(), `${text}: @${friend.username} and @${friend.username}`)

        await postLib.submitPost(page, '/')

        // The post shows both mentions by the friend's name, as links to
        // their profile.
        await postLib.waitForPostList(page)
        const postLocator = postLib.getPostByText(page, text)
        assert.equal(await postLocator.count(), 1, `Expected the post on the feed.`)
        const mentionsLocator = postLocator.getByRole('link', { name: /^@/ })
        await eventually(async () => assert.deepEqual(await mentionsLocator.allInnerTexts(), [ `@${friend.name}`, `@${friend.name}` ],
            `Expected both mentions to show the friend's name.`))
        assert.equal(await postLib.getPostContent(postLocator).innerText(), `${text}: @${friend.name} and @${friend.name}`)
        for (const mentionLocator of await mentionsLocator.all()) {
            assert.equal(await mentionLocator.getAttribute('href'), `/${friend.username}`)
        }
    })

    it('As a user, I should be able to reorder the images I attach.', { tags: [ 'full-regression' ] }, async function() {
        const { page } = await openAs('user1')
        const images = [ getMedia('image-1'), getMedia('image-2'), getMedia('image-3') ]
        const text = postLib.uniqueText('A post with reordered images')

        // The attachments are large: make the window tall enough to drag
        // them from one end to the other.
        await page.setViewportSize({ width: config.VIEWPORTS.desktop.width, height: 2000 })

        await openPage(page, '/')
        await postLib.openPostForm(page)
        await postLib.getPostFormTextbox(page).fill(text)
        await mediaLib.attachMedia(page, images)
        const [ first, second, third ] = await mediaLib.getDraftFileIds(page)
        for (const [ index, image ] of images.entries()) {
            assert.equal(await mediaLib.getDraftFile(page, image.name).getAttribute('id'), [ first, second, third ][index],
                `Expected ${image.name} to be attachment ${index + 1}.`)
        }

        // Drag the last to the top: it's first.
        await mediaLib.moveDraftFile(page, 2, 0)
        assert.deepEqual(await mediaLib.getDraftFileIds(page), [ third, first, second ])

        // Drag the second down to the last spot: it's last.
        await mediaLib.moveDraftFile(page, 1, 2)
        assert.deepEqual(await mediaLib.getDraftFileIds(page), [ third, second, first ])

        // Post it: the gallery is in the same order. This is what checks
        // the form kept the order, rather than just showing it (see
        // moveDraftFile()).
        await postLib.submitPost(page, '/')
        await postLib.waitForPostList(page)
        const postLocator = postLib.getPostByText(page, text)
        assert.equal(await postLocator.count(), 1, `Expected the post on the feed.`)
        assert.deepEqual(await getGalleryFileIds(postLocator), [ third, second, first ])
    })

    it('As a user, I should be able to post long strings without breaking the app.', { tags: [ 'full-regression' ] }, async function() {
        const { page } = await openAs('user1')
        const text = `${postLib.uniqueText('A long unbroken string:')} ${'a'.repeat(600)}`

        await openPage(page, '/')
        await postLib.openPostForm(page)
        await postLib.getPostFormTextbox(page).fill(text)
        await postLib.submitPost(page, '/')

        await postLib.waitForPostList(page)
        const postLocator = postLib.getPostByText(page, text)
        assert.equal(await postLocator.count(), 1, `Expected the post on the feed.`)
        assert.equal(await postLib.getPostContent(postLocator).innerText(), text)

        // Neither the post nor the page grows wider than the window, on
        // a desktop or on a phone.
        for (const [ name, viewport ] of Object.entries(config.VIEWPORTS)) {
            await page.setViewportSize(viewport)
            await assertFitsWindow(page, postLocator, name, viewport)
        }
    })

    it(`As a user, I'm asked before a post I've started is discarded.`, { tags: [ 'full-regression' ] }, async function() {
        const { page } = await openAs('user1')
        const image = getMedia('image-1')
        const text = postLib.uniqueText('A post to discard')
        const textboxLocator = postLib.getPostFormTextbox(page)
        const dialogLocator = postLib.getDiscardDialog(page)

        // With nothing written, Cancel goes back to the feed without
        // asking.
        await openPage(page, '/')
        await postLib.openPostForm(page)
        await page.getByRole('button', { name: 'Cancel', exact: true }).click()
        await page.waitForURL((url) => url.pathname === '/')
        await postLib.waitForPostList(page)
        assert.equal(await dialogLocator.count(), 0)

        // With text and an image, it asks.
        await postLib.openPostForm(page)
        await textboxLocator.fill(text)
        await mediaLib.attachMedia(page, [ image ])
        await page.getByRole('button', { name: 'Cancel', exact: true }).click()
        await dialogLocator.waitFor()
        assert.equal(await dialogLocator.isVisible(), true, `Expected to be asked whether to discard the post.`)

        // Keep editing: the form has both still.
        await dialogLocator.getByRole('button', { name: 'Keep Editing', exact: true }).click()
        await dialogLocator.waitFor({ state: 'detached' })
        assert.equal(new URL(page.url()).pathname, '/create')
        assert.equal(await textboxLocator.inputValue(), text)
        assert.equal(await mediaLib.getDraftFile(page, image.name).count(), 1, `Expected the image to stay attached.`)

        // Discard it: back to the feed, and the form starts over.
        await postLib.discardPostForm(page)
        await postLib.waitForPostList(page)
        assert.equal(new URL(page.url()).pathname, '/')
        assert.equal(await postLib.getCreatePostLink(page).innerText(), 'Write a new post to your feed...')
        assert.equal(await postLib.getPostByText(page, text).count(), 0)

        await postLib.openPostForm(page)
        assert.equal(await textboxLocator.inputValue(), '')
        assert.equal(await mediaLib.getDraftFiles(page).count(), 0)
    })

    describe('Post Drafts', function() {

        it('As a user, I can draft a post and it will be saved across reloads until I post it.', { tags: [ 'full-regression' ] }, async function() {
            const window = await openAs('user1')
            let page = window.page
            const draft = postLib.uniqueText('A draft')

            await openPage(page, '/')
            await postLib.openPostForm(page)
            await postLib.getPostFormTextbox(page).fill(draft)
            await mediaLib.attachMedia(page, [ getMedia('image-1') ])
            const ids = await mediaLib.getDraftFileIds(page)

            /**
             * Assert that the post form, as it opens again, has the draft in
             * it: its text and its image.
             *
             * @param {Page} page
             * @param {string} draft The draft's text.
             * @param {string[]} ids The ids of the draft's files, from
             * mediaLib.getDraftFileIds().
             *
             * @returns {Promise<void>}
             */
            const assertDraft = async function(page, draft, ids) {
                assert.equal(await postLib.getPostFormTextbox(page).inputValue(), draft)
                const attachedLocator = mediaLib.getDraftFiles(page)
                await mediaLib.getRemoveFileButton(attachedLocator.first()).waitFor()
                assert.deepEqual(await mediaLib.getDraftFileIds(page), ids)
                assert.equal((await mediaLib.getMediaSize(mediaLib.getMediaIn(attachedLocator.first()))).width, PROCESSED_WIDTH)
            }

            // Navigate away from the feed and back. The create post link
            // shows the draft, and the form has it.
            await followHeaderLink(page, 'Friends')
            await page.waitForURL('/friends')
            await followHeaderLink(page, 'Feeds')
            await postLib.waitForPostList(page)
            assert.equal(await postLib.getCreatePostLink(page).innerText(), draft)

            await postLib.openPostForm(page)
            await assertDraft(page, draft, ids)
            await followHeaderLink(page, 'Feeds')

            // Close the window, open a new one and load the feed. The draft
            // is still there.
            await page.close()
            page = await window.context.newPage()
            await openPage(page, '/')
            await postLib.waitForPostList(page)
            assert.equal(await postLib.getCreatePostLink(page).innerText(), draft)

            await postLib.openPostForm(page)
            await assertDraft(page, draft, ids)

            // Post it: it's on the feed, with its image, and no longer a
            // draft.
            await postLib.submitPost(page, '/')
            await postLib.waitForPostList(page)
            const postLocator = postLib.getPostByText(page, draft)
            assert.equal(await postLocator.count(), 1, `Expected the post on the feed.`)
            assert.equal(await postLib.getPostContent(postLocator).innerText(), draft)
            const mediaLocator = mediaLib.getShownMedia(postLocator)
            await mediaLib.waitForMedia(mediaLocator)
            assert.equal(await mediaLib.getFileId(mediaLocator), ids[0])
            assert.equal(await postLib.getCreatePostLink(page).innerText(), 'Write a new post to your feed...')
        })

        it('As a user, my drafts are cleared out when I log out.', { tags: [ 'full-regression' ] }, async function() {
            // Its own session, since logging out ends it.
            const { page, fixture } = await openAs('user1', { fresh: true })
            const draft = postLib.uniqueText('A draft to lose')

            await openPage(page, '/')
            await postLib.openPostForm(page)
            await postLib.getPostFormTextbox(page).fill(draft)
            await mediaLib.attachMedia(page, [ getMedia('image-1') ])
            await followHeaderLink(page, 'Feeds')
            await postLib.waitForPostList(page)
            assert.equal(await postLib.getCreatePostLink(page).innerText(), draft)

            await logOut(page)
            await logIn(page, fixture)
            await openPage(page, '/')

            // The draft is gone, from the create post link and the form:
            // no text, and no image.
            await postLib.waitForPostList(page)
            assert.equal(await postLib.getCreatePostLink(page).innerText(), 'Write a new post to your feed...')

            await postLib.openPostForm(page)
            assert.equal(await postLib.getPostFormTextbox(page).inputValue(), '')
            assert.equal(await mediaLib.getDraftFiles(page).count(), 0)
        })

        it('As a user, I can draft a post with a link and it will be saved across reloads.', { tags: [ 'full-regression' ] }, async function() {
            const window = await openAs('user1')
            let page = window.page
            const link = NEWS_LINKS.protocols
            const draft = `${postLib.uniqueText('A draft with a link')} ${link.url}`

            await openPage(page, '/')
            await postLib.openPostForm(page)
            await postLib.getPostFormTextbox(page).fill(draft)
            await mediaLib.waitForLinkPreview(page)

            /**
             * Assert that the post form, as it opens again, has the draft in
             * it: its text and its link's preview.
             *
             * @param {Page} page
             * @param {string} draft The draft's text.
             * @param {Object} link The link in it, from NEWS_LINKS: its `url`
             * and `title`.
             *
             * @returns {Promise<void>}
             */
            const assertDraft = async function(page, draft, link) {
                assert.equal(await postLib.getPostFormTextbox(page).inputValue(), draft)
                await mediaLib.waitForLinkPreview(page)
                const previewLocator = mediaLib.getLinkPreview(page)
                assert.equal(await previewLocator.count(), 1, `Expected the draft's link preview.`)
                assert.equal(await mediaLib.getLinkPreviewTitle(previewLocator).innerText(), link.title)
                assert.equal(await previewLocator.getAttribute('href'), link.url)
            }

            // Navigate away from the feed and back.
            await followHeaderLink(page, 'Friends')
            await page.waitForURL('/friends')
            await followHeaderLink(page, 'Feeds')
            await postLib.waitForPostList(page)
            assert.equal(await postLib.getCreatePostLink(page).innerText(), draft)

            await postLib.openPostForm(page)
            await assertDraft(page, draft, link)
            await followHeaderLink(page, 'Feeds')

            // Close the window, open a new one and load the feed.
            await page.close()
            page = await window.context.newPage()
            await openPage(page, '/')
            await postLib.waitForPostList(page)
            assert.equal(await postLib.getCreatePostLink(page).innerText(), draft)

            await postLib.openPostForm(page)
            await assertDraft(page, draft, link)

            // Post it: it's on the feed with its preview.
            await postLib.submitPost(page, '/')
            await postLib.waitForPostList(page)
            const postLocator = postLib.getPostByText(page, draft)
            assert.equal(await postLocator.count(), 1, `Expected the post on the feed.`)
            assert.equal(await postLib.getPostContent(postLocator).innerText(), draft)
            const previewLocator = mediaLib.getLinkPreview(postLocator)
            await previewLocator.waitFor()
            assert.equal(await mediaLib.getLinkPreviewTitle(previewLocator).innerText(), link.title)
            assert.equal(await previewLocator.getAttribute('href'), link.url)
            assert.equal(await postLib.getCreatePostLink(page).innerText(), 'Write a new post to your feed...')
        })

        it('As a user, my link drafts are cleared out when I log out.', { tags: [ 'full-regression' ] }, async function() {
            // Its own session, since logging out ends it.
            const { page, fixture } = await openAs('user1', { fresh: true })
            const draft = `${postLib.uniqueText('A link draft to lose')} ${NEWS_LINKS.protocols.url}`

            await openPage(page, '/')
            await postLib.openPostForm(page)
            await postLib.getPostFormTextbox(page).fill(draft)
            await mediaLib.waitForLinkPreview(page)
            await followHeaderLink(page, 'Feeds')
            await postLib.waitForPostList(page)
            assert.equal(await postLib.getCreatePostLink(page).innerText(), draft)

            await logOut(page)
            await logIn(page, fixture)
            await openPage(page, '/')

            // The draft is gone: no text, and no preview.
            await postLib.waitForPostList(page)
            assert.equal(await postLib.getCreatePostLink(page).innerText(), 'Write a new post to your feed...')

            await postLib.openPostForm(page)
            assert.equal(await postLib.getPostFormTextbox(page).inputValue(), '')
            assert.equal(await mediaLib.getLinkPreview(page).count(), 0)
        })
    })

    describe('Links', function() {

        it('As a user, links in the post body are highlighted.', { tags: [ 'full-regression' ] }, async function() {
            const { page } = await openAs('user1')
            const full = NEWS_LINKS.protocols.url
            // The same link without its scheme, which the app links with
            // http://.
            const incomplete = NEWS_LINKS.enshittification.url.replace(/^https:\/\//, '')

            for (const [ label, link, href ] of [ [ 'A full link:', full, full ], [ 'An incomplete link:', incomplete, `http://${incomplete}` ] ]) {
                const text = `${postLib.uniqueText(label)} ${link} is a link.`
                const postLocator = await postFromFeed(page, text)
                assert.equal(await postLocator.count(), 1, `Expected the post on the feed.`)
                assert.equal(await postLib.getPostContent(postLocator).innerText(), text)

                // The link, in the text, is a link, which opens in a new tab.
                const highlightedLocator = postLib.getPostContent(postLocator).getByRole('link', { name: link, exact: true })
                assert.equal(await highlightedLocator.count(), 1, `Expected '${link}' to be a link.`)
                assert.equal(await highlightedLocator.getAttribute('href'), href)
                assert.equal(await highlightedLocator.getAttribute('target'), '_blank')
            }
        })

        it(`As a user, a long link doesn't break the mobile layout.`, { tags: [ 'full-regression' ] }, async function() {
            const { page } = await openAs('user1')
            // A fragment, so the link is long without changing what the
            // server fetches for its preview.
            const link = `${NEWS_LINKS.protocols.url}#${'a'.repeat(300)}`
            const text = `${postLib.uniqueText('A long link:')} ${link}`

            const postLocator = await postFromFeed(page, text)
            assert.equal(await postLocator.count(), 1, `Expected the post on the feed.`)
            assert.equal(await postLib.getPostContent(postLocator).innerText(), text)
            assert.equal(await postLib.getPostContent(postLocator).getByRole('link', { name: link, exact: true }).count(), 1)

            await page.setViewportSize(config.VIEWPORTS.mobile)
            await assertFitsWindow(page, postLocator, 'mobile', config.VIEWPORTS.mobile)
        })
    })

    describe('Images', function() {

        it('As a user, I can post the supported image formats.', { tags: [ 'full-regression' ] }, async function() {
            const { page } = await openAs('user1')

            for (const image of [ getMedia('image-1'), getMedia('png') ]) {
                const text = postLib.uniqueText(`A post with a ${image.name}`)
                await openPage(page, '/')
                await postLib.openPostForm(page)
                await postLib.getPostFormTextbox(page).fill(text)
                await mediaLib.attachMedia(page, [ image ])
                const [ id ] = await mediaLib.getDraftFileIds(page)
                await postLib.submitPost(page, '/')

                // The post shows the image, processed.
                await postLib.waitForPostList(page)
                const postLocator = postLib.getPostByText(page, text)
                assert.equal(await postLocator.count(), 1, `Expected the ${image.name} post on the feed.`)
                const mediaLocator = mediaLib.getShownMedia(postLocator)
                await mediaLib.waitForMedia(mediaLocator)
                assert.equal(await mediaLib.getFileId(mediaLocator), id)
                assert.equal((await mediaLib.getMediaSize(mediaLocator)).width, PROCESSED_WIDTH)
            }
        })

        it(`As a user, I can't post until my image has finished uploading.`, { tags: [ 'full-regression' ] }, async function() {
            const { page } = await openAs('user1')
            const text = postLib.uniqueText('A post that waited for its image')
            const errorLocator = page.getByRole('alert').filter({ hasText: 'Your file is still uploading.' })

            // Hold the upload until we've tried to post.
            let release = null
            const released = new Promise((resolve) => { release = resolve })
            await page.route('**/upload/*/image', async (route) => {
                await released
                await route.continue()
            })

            await openPage(page, '/')
            await postLib.openPostForm(page)
            await postLib.getPostFormTextbox(page).fill(text)
            await mediaLib.chooseFiles(page, mediaLib.getAddImageButton(page), [ getMedia('image-1').path ])
            await mediaLib.getDraftFiles(page).getByText('Uploading.').waitFor()
            await page.getByRole('button', { name: 'Post', exact: true }).click()

            // The form says to wait, and stays open with the draft in it.
            await errorLocator.waitFor()
            assert.equal(await errorLocator.innerText(), 'Your file is still uploading. Please wait for it to finish before posting.')
            assert.equal(await postLib.getPostFormTextbox(page).inputValue(), text)

            release()
            await mediaLib.waitForDraftFile(page, getMedia('image-1').name)
            await postLib.submitPost(page, '/')
            await postLib.waitForPostList(page)
            const postLocator = postLib.getPostByText(page, text)
            assert.equal(await postLocator.count(), 1, `Expected the post on the feed.`)
            await mediaLib.waitForMedia(mediaLib.getShownMedia(postLocator))
        })

        it('As a user, corrupted images are rejected.', { tags: [ 'full-regression' ] }, async function() {
            const { page } = await openAs('user1')
            const failureLocator = page.getByRole('alert').filter({ hasText: 'Image failed to process.' })

            await openPage(page, '/')
            await postLib.openPostForm(page)

            for (const key of [ 'png', 'image-1' ]) {
                const corrupted = getCorruptedMedia(key)
                await mediaLib.chooseFiles(page, mediaLib.getAddImageButton(page), [ corrupted ])

                // Processing it fails, which the form says, and it isn't
                // attached once the message goes.
                await failureLocator.waitFor({ timeout: config.MEDIA_TIMEOUT })
                assert.equal(await failureLocator.innerText(),
                    'Image failed to process. This could be because the file was corrupted or invalid in some way.')
                await failureLocator.waitFor({ state: 'detached' })
                await eventually(async () => assert.equal(await mediaLib.getDraftFiles(page).count(), 0,
                    `Expected ${corrupted.name} not to be attached.`))
            }

            // Trying again is a new upload, which isn't held up by the ones
            // that failed.
            await mediaLib.attachMedia(page, [ getMedia('image-1') ])
            assert.equal(await mediaLib.getDraftFiles(page).count(), 1)
        })

        it(`As a user, images of a type we don't support are refused.`, { tags: [ 'full-regression' ] }, async function() {
            const { page } = await openAs('user1')
            const unsupported = { name: 'unsupported.webp', mimeType: 'image/webp', buffer: Buffer.from('RIFF\0\0\0\0WEBPVP8 ') }

            await openPage(page, '/')
            await postLib.openPostForm(page)
            await mediaLib.chooseFiles(page, mediaLib.getAddImageButton(page), [ unsupported ])

            const errorLocator = page.getByRole('alert').filter({ hasText: unsupported.name })
            await errorLocator.waitFor()
            assert.equal(await errorLocator.innerText(), `'${unsupported.name}' was an invalid file type. Supported types are: image/jpeg,image/png`)
            assert.equal(await mediaLib.getDraftFiles(page).count(), 0)
        })

        it(`As a user, I can remove an image I've attached before I post.`, { tags: [ 'full-regression' ] }, async function() {
            const { page } = await openAs('user1')
            const images = [ getMedia('image-1'), getMedia('image-2') ]
            const text = postLib.uniqueText('A post that lost an image')

            await openPage(page, '/')
            await postLib.openPostForm(page)
            await postLib.getPostFormTextbox(page).fill(text)
            await mediaLib.attachMedia(page, images)
            const [ , kept ] = await mediaLib.getDraftFileIds(page)

            // Remove the first: the second stays.
            await mediaLib.removeDraftFile(mediaLib.getDraftFile(page, images[0].name))
            assert.deepEqual(await mediaLib.getDraftFileIds(page), [ kept ])
            assert.equal(await mediaLib.getDraftFile(page, images[1].name).count(), 1)

            // The post has the one image, without a gallery.
            await postLib.submitPost(page, '/')
            await postLib.waitForPostList(page)
            const postLocator = postLib.getPostByText(page, text)
            assert.equal(await postLocator.count(), 1, `Expected the post on the feed.`)
            const mediaLocator = mediaLib.getShownMedia(postLocator)
            await mediaLib.waitForMedia(mediaLocator)
            assert.equal(await mediaLib.getFileId(mediaLocator), kept)
            assert.equal(await mediaLib.getGallery(postLocator).count(), 0)
        })
    })

    describe('Videos', function() {

        it('As a user, I can post the supported video formats.', { tags: [ 'full-regression' ] }, async function() {
            const { page } = await openAs('user1')

            for (const video of [ getMedia('video'), getMedia('mov') ]) {
                const text = postLib.uniqueText(`A post with a ${video.name}`)
                await openPage(page, '/')
                await postLib.openPostForm(page)
                await postLib.getPostFormTextbox(page).fill(text)
                await mediaLib.attachMedia(page, [ video ])
                const [ id ] = await mediaLib.getDraftFileIds(page)
                await postLib.submitPost(page, '/')

                // The post shows the video, which plays.
                await postLib.waitForPostList(page)
                const postLocator = postLib.getPostByText(page, text)
                assert.equal(await postLocator.count(), 1, `Expected the ${video.name} post on the feed.`)
                const mediaLocator = mediaLib.getShownMedia(postLocator)
                await mediaLib.waitForMedia(mediaLocator)
                assert.equal(await mediaLib.getFileId(mediaLocator), id)

                await mediaLib.playVideo(postLocator)
                await eventually(async () => {
                    const playback = await mediaLib.getPlayback(mediaLocator)
                    assert.equal(playback.error, null)
                    assert.ok(playback.currentTime >= 1 || playback.ended, `Expected the ${video.name} to play: it's at ${playback.currentTime}s.`)
                })
            }
        })

        it(`As a user, I can't post until my video has finished processing, unless I remove it.`, { tags: [ 'full-regression' ] }, async function() {
            const { page } = await openAs('user1')
            const text = postLib.uniqueText(`A post that didn't wait for its video`)
            const errorLocator = page.getByRole('alert').filter({ hasText: 'Your file is still processing.' })

            await openPage(page, '/')
            await postLib.openPostForm(page)
            await postLib.getPostFormTextbox(page).fill(text)
            await mediaLib.chooseFiles(page, mediaLib.getAddVideoButton(page), [ getMedia('video').path ])
            await mediaLib.getDraftFiles(page).getByText('Processing.').waitFor({ timeout: config.MEDIA_TIMEOUT })
            await page.getByRole('button', { name: 'Post', exact: true }).click()

            await errorLocator.waitFor()
            assert.equal(await errorLocator.innerText(), 'Your file is still processing. Please wait for it to finish before posting.')

            await mediaLib.removeDraftFile(mediaLib.getDraftFiles(page))
            await postLib.submitPost(page, '/')
            await postLib.waitForPostList(page)
            assert.equal(await postLib.getPostByText(page, text).count(), 1, `Expected the post on the feed.`)
        })

        it('As a user, corrupted videos are rejected.', { tags: [ 'full-regression' ] }, async function() {
            const { page } = await openAs('user1')
            const failureLocator = page.getByRole('alert').filter({ hasText: 'Video failed to process.' })

            await openPage(page, '/')
            await postLib.openPostForm(page)

            for (const key of [ 'video', 'mov' ]) {
                const corrupted = getCorruptedMedia(key)
                await mediaLib.chooseFiles(page, mediaLib.getAddVideoButton(page), [ corrupted ])

                await failureLocator.waitFor({ timeout: config.MEDIA_TIMEOUT })
                assert.equal(await failureLocator.innerText(),
                    'Video failed to process. This could be because the file was corrupted or invalid in some way.')
                await failureLocator.waitFor({ state: 'detached' })
                await eventually(async () => assert.equal(await mediaLib.getDraftFiles(page).count(), 0,
                    `Expected ${corrupted.name} not to be attached.`))
            }

            // Trying again is a new upload, which isn't held up by the ones
            // that failed.
            await mediaLib.attachMedia(page, [ getMedia('mov') ])
            assert.equal(await mediaLib.getDraftFiles(page).count(), 1)
        })

        it(`As a user, videos of a type we don't support are refused.`, { tags: [ 'full-regression' ] }, async function() {
            const { page } = await openAs('user1')
            const unsupported = { name: 'unsupported.webm', mimeType: 'video/webm', buffer: Buffer.from([ 0x1a, 0x45, 0xdf, 0xa3 ]) }

            await openPage(page, '/')
            await postLib.openPostForm(page)
            await mediaLib.chooseFiles(page, mediaLib.getAddVideoButton(page), [ unsupported ])

            const errorLocator = page.getByRole('alert').filter({ hasText: unsupported.name })
            await errorLocator.waitFor()
            assert.equal(await errorLocator.innerText(), `'${unsupported.name}' was an invalid file type. Supported types are: video/mp4,video/quicktime`)
            assert.equal(await mediaLib.getDraftFiles(page).count(), 0)
        })
    })

    describe('Public Posts', function() {

        it('As a user, I can make a post public from the post form.', { tags: [ 'full-regression' ] }, async function() {
            const author = await openAs('user1')
            const stranger = await openAs('user3')
            const text = postLib.uniqueText('A public post')
            const page = author.page

            // The form is for friends until told otherwise.
            await openPage(page, '/')
            await postLib.openPostForm(page)
            assert.equal((await postLib.getFormVisibility(page).innerText()).trim(), 'Friends')

            await postLib.chooseVisibility(page, 'Public')
            assert.equal((await postLib.getFormVisibility(page).innerText()).trim(), 'Public')
            await postLib.getPostFormTextbox(page).fill(text)
            await postLib.submitPost(page, '/')

            // The post says it's public.
            await postLib.waitForPostList(page)
            const postLocator = postLib.getPostByText(page, text)
            assert.equal(await postLocator.count(), 1, `Expected the post on the feed.`)
            assert.equal(await postLib.getPostVisibility(postLocator).innerText(), 'Public')

            // A stranger sees it on User1's profile.
            await openPage(stranger.page, `/${user1.fixture.username}`)
            await postLib.waitForPostList(stranger.page)
            const seenPostLocator = postLib.getPostByText(stranger.page, text)
            assert.equal(await seenPostLocator.count(), 1, `Expected the public post on User1's profile.`)
            assert.equal(await postLib.getPostContent(seenPostLocator).innerText(), text)
        })

        it('As a user, mentioning someone in a post notifies them.', { tags: [ 'full-regression' ] }, async function() {
            const author = await openAs('user1')
            const mentioned = await openAs('user2')

            // The notification quotes the post's first 20 characters,
            // which uniqueText() makes unique to this post.
            const intro = postLib.uniqueText('Hi')
            assert.ok(intro.length <= 20, `The post has to be told apart by its first 20 characters, but its label is ${intro.length}.`)
            const text = `${intro} @${mentioned.fixture.username}, this is for you.`

            await openPage(author.page, '/')
            await postLib.openPostForm(author.page)
            await postLib.getPostFormTextbox(author.page).fill(text)
            await postLib.submitPost(author.page, '/')
            await postLib.waitForPostList(author.page)
            const postLocator = postLib.getPostByText(author.page, intro)
            assert.equal(await postLocator.count(), 1, `Expected the post on the feed.`)
            const id = await postLocator.getAttribute('id')

            // The worker sends the notification, so it may take a moment to
            // arrive: open the notification menu until it's there.
            const page = mentioned.page
            const notificationsButtonLocator = getNotificationsButton(page)
            const notificationLocator = page.getByRole('menuitem').filter({ hasText: `mentioned you in their post, "${intro}` })
            await eventually(async () => {
                await openPage(page, '/')
                await notificationsButtonLocator.click()
                await notificationLocator.waitFor({ timeout: 1000 })
            }, { timeout: Math.max(config.TIMEOUT, 30000) })

            assert.match(await notificationsButtonLocator.getAttribute('aria-label'), /^Notifications, [1-9]\d* unread$/)
            assert.equal(await notificationLocator.innerText(),
                `${author.fixture.name} mentioned you in their post, "${text.substring(0, 20)}...".`)

            // It links to the post.
            await notificationLocator.click()
            await postLib.waitForPermalinkPage(page)
            assert.equal(new URL(page.url()).pathname, `/${author.fixture.username}/${id}`)
            // The mention shows the username until the user has loaded, and
            // then their name.
            await eventually(async () => assert.equal(await postLib.getPostContent(postLib.getPostById(page, id)).innerText(),
                `${intro} @${mentioned.fixture.name}, this is for you.`))
        })
    })

    describe('Announcements', function() {

        it('As a site admin, I can make announcement and info posts, which every user sees.', { tags: [ 'full-regression' ] }, async function(t) {
            // Everyone who shows announcements and info posts sees these on
            // their feed, until they're deleted with the user who made them,
            // when the test ends.
            await createTestUsers(t, {
                'announcer': { name: 'Test User Announcer', siteRole: 'admin' },
                'reader': { name: 'Test User Reader' }
            })

            // The fixtures start with announcement and info posts hidden from
            // their feeds (see TestController), so other tests' feeds, and
            // staging's, are only what they post. Show them to these two,
            // before they log in in the browser, since a session keeps the
            // settings it logged in with.
            for (const key of [ 'announcer', 'reader' ]) {
                const { session, user } = await loginAs(key)
                await setUserSettings(session, user.id, { ...user.settings, showAnnouncements: true, showInfo: true })
            }

            const siteAdmin = await openAs('announcer')
            const reader = await openAs('reader')

            // A user who isn't a site admin has no choice of type.
            await openPage(reader.page, '/')
            await postLib.openPostForm(reader.page)
            await postLib.getVisibilityButton(reader.page).waitFor()
            assert.equal(await postLib.getPostTypeButton(reader.page).count(), 0)

            const made = []
            for (const type of [ 'Announcement', 'Info' ]) {
                const page = siteAdmin.page
                const text = postLib.uniqueText(`An ${type.toLowerCase()} post`)

                // They're public, without a choice.
                await openPage(page, '/')
                await postLib.openPostForm(page)
                await postLib.choosePostType(page, type)
                assert.equal((await postLib.getFormVisibility(page).innerText()).trim(), 'Public')
                assert.equal(await postLib.getVisibilityButton(page).count(), 0)

                await postLib.getPostFormTextbox(page).fill(text)
                await postLib.submitPost(page, '/')
                await postLib.waitForPostList(page)
                const postLocator = postLib.getPostByText(page, text)
                assert.equal(await postLocator.count(), 1, `Expected the ${type} post on the feed.`)
                assert.equal(await postLib.getPostType(postLocator).innerText(), type)
                assert.equal(await postLib.getPostVisibility(postLocator).innerText(), 'Public')
                made.push({ text: text, type: type })
            }

            // The reader isn't the site admin's friend, and sees both.
            await openPage(reader.page, '/')
            await postLib.waitForPostList(reader.page)
            for (const { text, type } of made) {
                const postLocator = postLib.getPostByText(reader.page, text)
                assert.equal(await postLocator.count(), 1, `Expected the ${type} post on the reader's feed.`)
                assert.equal(await postLib.getPostType(postLocator).innerText(), type)
            }
        })
    })

    describe('Validation', function() {

        it('As a user, the post form stops at 10,000 characters.', { tags: [ 'full-regression' ] }, async function() {
            const { page } = await openAs('user1')
            const textboxLocator = postLib.getPostFormTextbox(page)
            const errorLocator = page.getByText('Posts are limited to 10,000 characters...')

            await openPage(page, '/')
            await postLib.openPostForm(page)

            // One character too many: it says so, and doesn't take it.
            await textboxLocator.fill('a'.repeat(10001))
            await errorLocator.waitFor()
            assert.equal(await errorLocator.isVisible(), true)
            assert.equal(await textboxLocator.inputValue(), '')

            // Exactly the limit: it takes it, and the error goes.
            await textboxLocator.fill('a'.repeat(10000))
            await errorLocator.waitFor({ state: 'detached' })
            assert.equal((await textboxLocator.inputValue()).length, 10000)
        })
    })

    describe('Shared Posts', function() {

        it('As a user, I can share a public post.', { tags: [ 'full-regression' ] }, async function() {
            const original = await createPost(user2.session, user2.user.id, {
                visibility: 'public',
                content: postLib.uniqueText('A post worth sharing')
            })
            const sharing = postLib.uniqueText('Sharing my friend\'s post')
            const { page } = await openAs('user1')

            await openPage(page, '/')
            await postLib.waitForPostList(page)
            const postLocator = postLib.getPostById(page, original.id)
            assert.equal(await postLocator.count(), 1, `Expected User2's post on User1's feed.`)

            // Share opens the post form with the post in it, and nothing
            // else to attach.
            await postLib.getShareButton(postLocator).click()
            await page.waitForURL(/\/create\?.*sharedPostId=/)
            const sharedInFormLocator = postLib.getSharedPostInForm(page)
            await sharedInFormLocator.waitFor()
            assert.equal(await sharedInFormLocator.getAttribute('id'), original.id)
            assert.equal(await postLib.getPostContent(sharedInFormLocator).innerText(), original.content)
            assert.equal(await mediaLib.getAddImageButton(page).count(), 0)
            assert.equal(await mediaLib.getAddVideoButton(page).count(), 0)

            // Post it: the share has User1's text, and User2's post in it.
            await postLib.getPostFormTextbox(page).fill(sharing)
            await postLib.submitPost(page, '/')
            await postLib.waitForPostList(page)
            const sharingPostLocator = postLib.getPostByText(page, sharing)
            assert.equal(await sharingPostLocator.count(), 1, `Expected the share on User1's feed.`)
            assert.equal(await postLib.getPostContent(sharingPostLocator).innerText(), sharing)
            const sharedPostLocator = postLib.getSharedPost(sharingPostLocator)
            await sharedPostLocator.waitFor()
            assert.equal(await sharedPostLocator.getAttribute('id'), original.id)
            assert.equal(await postLib.getPostContent(sharedPostLocator).innerText(), original.content)
        })

        it('As a user, I cannot share a private post.', { tags: [ 'full-regression' ] }, async function() {
            const privatePost = await createPost(user2.session, user2.user.id, {
                visibility: 'private',
                content: postLib.uniqueText('A post for friends only')
            })
            const publicPost = await createPost(user2.session, user2.user.id, {
                visibility: 'public',
                content: postLib.uniqueText('A post for anyone')
            })
            const { page } = await openAs('user1')

            // Of User2's posts on User1's feed, only the public one can be
            // shared.
            await openPage(page, '/')
            await postLib.waitForPostList(page)
            const privatePostLocator = postLib.getPostById(page, privatePost.id)
            const publicPostLocator = postLib.getPostById(page, publicPost.id)
            assert.equal(await privatePostLocator.count(), 1, `Expected User2's private post on User1's feed.`)
            assert.equal(await publicPostLocator.count(), 1, `Expected User2's public post on User1's feed.`)
            assert.equal(await postLib.getShareButton(privatePostLocator).count(), 0)
            assert.equal(await postLib.getShareButton(publicPostLocator).count(), 1)
        })
    })
})

// Assert that `postLocator` and the page on it fit in the window, `viewport`,
// which is called `name`: nothing runs past its sides, and it doesn't scroll
// sideways.
const assertFitsWindow = async function(page, postLocator, name, viewport) {
    await eventually(async () => {
        const box = await postLocator.boundingBox()
        assert.ok(box.x >= 0 && box.x + box.width <= viewport.width,
            `On ${name}, the post (${box.x} to ${box.x + box.width}) runs outside the window (0 to ${viewport.width}).`)

        const widths = await page.evaluate(() => ({
            content: document.documentElement.scrollWidth,
            window: document.documentElement.clientWidth
        }))
        assert.ok(widths.content <= widths.window,
            `On ${name}, the page scrolls sideways: it's ${widths.content} wide in a ${widths.window} window.`)
    })
}
