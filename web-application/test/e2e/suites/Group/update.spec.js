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
 * Update Group: documentation/testing/test-cases/Group/update/
 *
 * Every case the integration tests don't cover. Each test updates a group of
 * its own, made through the API with User1 as its admin, so what one changes
 * doesn't reach the next.
 *
 * Each test is tagged with every suite it's in (see ../../lib/suites.js):
 * all of them 'full-regression', and the Smoke Test's cases 'smoke-test'
 * too.
 ******************************************************************************/

const { describe, it, before, after, afterEach } = require('node:test')
const assert = require('node:assert/strict')

const { loginAs } = require('../../../lib/authentication')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../lib/testUsers')
const { createGroup, deleteGroup, addConfirmedMember } = require('../../../lib/groups')
const { uploadMedia } = require('../../../lib/files')
const { getMedia } = require('../../../lib/fixtures/media')

const { startBrowser, stopBrowser, openAs, cleanUp } = require('../../lib/browser')
const { checkSuite } = require('../../lib/suites')
const { getNotifications, openNotifications, waitForNotification } = require('../../lib/app')
const groupLib = require('../../lib/groups')
const groupModerationLib = require('../../lib/groupModerations')
const postLib = require('../../lib/posts')
const mediaLib = require('../../lib/media')
const { eventually } = require('../../lib/wait')

// The width of the group image a group's profile shows: processing scales
// images to it.
const PROFILE_IMAGE_WIDTH = 200

describe('Update Group', function() {

    // API sessions, for setting up and cleaning up.
    let user1 = null
    let user2 = null
    let user3 = null

    // The groups the tests update, to delete when the file is done.
    const groups = []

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
    })

    afterEach(async function(t) {
        await cleanUp(t)
        checkSuite(t)
    })

    after(async function() {
        await stopBrowser()

        if ( user1 ) {
            for (const group of groups) {
                await deleteGroup(user1.session, group.id)
            }
        }
        await deleteSuiteUsers()
    })

    /**
     * Make a Public group of User1's to update, through the API, that anyone
     * may post in, with User2 and User3 as members.
     *
     * @param {Object} [fields] Any other fields to give it.
     *
     * @returns {Promise<Group>}
     */
    const createGroupToUpdate = async function(fields = {}) {
        const title = `Public Group ${groupLib.uniqueTag()}`
        const group = await createGroup(user1.session, {
            type: 'open',
            postPermissions: 'anyone',
            title: title,
            slug: title.toLowerCase().replaceAll(' ', '-'),
            shortDescription: 'A group to update.',
            ...fields
        })
        groups.push(group)

        await addConfirmedMember(user1.session, user2.session, group.id, user2.user.id)
        await addConfirmedMember(user1.session, user3.session, group.id, user3.user.id)
        return group
    }

    /**
     * As the group's admin, open its Settings, from its page, as a person
     * does.
     *
     * @param {Page} page A window of the group's admin.
     * @param {Group} group
     *
     * @returns {Promise<void>}
     */
    const openSettings = async function(page, group) {
        await groupLib.openGroup(page, group)
        await groupLib.chooseMoreAction(page, 'Settings')
        await page.waitForURL((url) => url.pathname === `/group/${group.slug}/settings`)
        await groupLib.getTitleField(page).waitFor()
    }

    /**
     * Assert that the group image on `page`'s profile is the File with
     * `fileId`, cropped: it's square, at the width the profile shows it. The
     * crop scales each side on its own, and rounds, so one side can come out
     * a pixel longer.
     *
     * @param {Page} page A window on the group's page.
     * @param {string} fileId
     *
     * @returns {Promise<void>}
     */
    const assertImage = async function(page, fileId) {
        const imageLocator = groupLib.getGroupImage(page)
        await mediaLib.waitForMedia(imageLocator)
        assert.equal(await mediaLib.getFileId(imageLocator), fileId)
        const size = await mediaLib.getMediaSize(imageLocator)
        assert.equal(size.width, PROFILE_IMAGE_WIDTH, `Expected the group image at the profile's width: it's ${JSON.stringify(size)}.`)
        assert.ok(Math.abs(size.height - size.width) <= 1, `Expected the group image to be square: it's ${JSON.stringify(size)}.`)
    }

    /**
     * As a member of `group`, post `text` in it from its page, and get the
     * post, as its feed shows it.
     *
     * @param {Page} page A window of a member of the group.
     * @param {Group} group
     * @param {string} text
     *
     * @returns {Promise<Locator>}
     */
    const postInGroup = async function(page, group, text) {
        await groupLib.openGroup(page, group)
        await groupLib.openGroupPostForm(page, group)
        await groupLib.getGroupPostFormTextbox(page, group).fill(text)
        await postLib.submitPost(page, `/group/${group.slug}`)
        await postLib.waitForPostList(page)
        return postLib.getPostByText(page, text)
    }

    it(`As a group admin, I can update a group's profile.`, { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const original = await uploadMedia(user1.session, user1.user.id, 'image-3')
        const group = await createGroupToUpdate({ fileId: original.id })
        const description = 'A group that has been updated.'
        const { page } = await openAs('user1')

        await openSettings(page, group)

        // A new image, in place of the group's, cropped...
        await mediaLib.getRemoveImageButton(page).click()
        await mediaLib.attachCroppedImage(page, getMedia('png'))
        await mediaLib.moveCropBox(page, 40, 20)
        const fileId = await mediaLib.getFileId(mediaLib.getDraftImage(page))
        assert.notEqual(fileId, original.id)

        // ...and a new description.
        await groupLib.getShortDescriptionField(page).fill(description)
        await groupLib.saveGroupSettings(page)

        await assertImage(page, fileId)
        assert.equal(await groupLib.getShortDescription(page), description)

        // Who may post.
        assert.equal((await groupLib.getPostingPermissions(page).innerText()).trim(), 'Anyone may Post')
        await openSettings(page, group)
        await groupLib.changePostingPermissions(page, 'Require Approval')
        await eventually(async () => assert.equal((await groupLib.getPostingPermissions(page).innerText()).trim(), 'Posts Require Approval'))

        // All three are still there once the group's page is loaded again.
        await groupLib.openGroup(page, group)
        await assertImage(page, fileId)
        assert.equal(await groupLib.getShortDescription(page), description)
        assert.equal((await groupLib.getPostingPermissions(page).innerText()).trim(), 'Posts Require Approval')
    })

    it(`As a group admin, I can update a group and keep its image.`, { tags: [ 'full-regression' ] }, async function() {
        const image = await uploadMedia(user1.session, user1.user.id, 'image-3')
        const group = await createGroupToUpdate({ fileId: image.id })
        const description = 'A group with an image already.'
        const { page } = await openAs('user1')
        await openSettings(page, group)

        // The form crops the image again, and has to wait for it to be
        // processed before it saves the group.
        await mediaLib.waitForMedia(mediaLib.getDraftImage(page))
        await groupLib.getShortDescriptionField(page).fill(description)
        await groupLib.saveGroupSettings(page)

        assert.equal(await groupLib.getShortDescription(page), description)
        // The page shows the image from before it was cropped until it's
        // reloaded: see
        // documentation/issues/bug/File/a-cropped-image-shows-uncropped-until-a-reload.md
        await page.reload()
        await assertImage(page, image.id)
    })

    it(`As a group admin, the group settings form doesn't commit until submitted.`, { tags: [ 'full-regression' ] }, async function() {
        const group = await createGroupToUpdate()
        const title = `Retitled Group ${groupLib.uniqueTag()}`
        const description = 'A group with a new description.'
        const { page, context } = await openAs('user1')

        await openSettings(page, group)
        await groupLib.getTitleField(page).fill(title)
        await groupLib.getShortDescriptionField(page).fill(description)

        // In another tab, the group is as it was.
        const other = await context.newPage()
        await groupLib.openGroup(other, group)
        assert.equal(await groupLib.getGroupTitle(other).innerText(), group.title)
        assert.equal(await groupLib.getShortDescription(other), group.shortDescription)

        // Once the form's submitted, it isn't.
        await groupLib.saveGroupSettings(page)
        await other.reload()
        await groupLib.waitForGroupPage(other)
        assert.equal(await groupLib.getGroupTitle(other).innerText(), title)
        assert.equal(await groupLib.getShortDescription(other), description)
    })

    it(`As a group admin, I cannot change a group's URL or visibility after creation.`, { tags: [ 'full-regression' ] }, async function() {
        const group = await createGroupToUpdate()
        const { page } = await openAs('user1')

        // The settings offer neither: only the form that creates a group
        // has them.
        await openSettings(page, group)
        assert.equal(await groupLib.getTitleField(page).inputValue(), group.title)
        assert.equal(await groupLib.getUrlField(page).count(), 0, `Expected no URL field in the group's settings.`)
        assert.equal(await groupLib.getVisibilityControl(page).count(), 0, `Expected no Visibility control in the group's settings.`)
        assert.equal(await page.getByRole('radio', { name: 'Public', exact: true }).count(), 0)
    })

    it('As a group admin, renaming the group notifies its members.', { tags: [ 'full-regression' ] }, async function() {
        const group = await createGroupToUpdate()
        const title = `Renamed Group ${groupLib.uniqueTag()}`
        const admin = await openAs('user1')
        const member = await openAs('user2')

        await openSettings(admin.page, group)
        await groupLib.getTitleField(admin.page).fill(title)
        await groupLib.saveGroupSettings(admin.page)
        assert.equal(await groupLib.getGroupTitle(admin.page).innerText(), title)

        // User2 is told, and the notification opens the group.
        const notification = `An admin has change the title of group ${group.title} to ${title}.`
        const notificationLocator = getNotifications(member.page, notification)
        await waitForNotification(member.page, notificationLocator)
        assert.equal(await notificationLocator.count(), 1, `Expected one notification of the new title.`)
        await notificationLocator.click()
        await member.page.waitForURL((url) => url.pathname === `/group/${group.slug}`)
        await groupLib.waitForGroupPage(member.page)
        assert.equal(await groupLib.getGroupTitle(member.page).innerText(), title)

        // User1, who changed it, isn't.
        await openNotifications(admin.page)
        assert.equal(await getNotifications(admin.page, notification).count(), 0, `Expected no notification of one's own change.`)
    })

    it('As a group admin, changing Posting Permissions takes effect right away.', { tags: [ 'full-regression' ] }, async function() {
        const group = await createGroupToUpdate()
        const held = postLib.uniqueText('A post held for approval')
        const published = postLib.uniqueText('A post published straight away')
        const admin = await openAs('user1')
        const poster = await openAs('user3')
        const reader = await openAs('user2')

        // Posts need approval: User3's is held. User2, another member,
        // doesn't see it.
        await openSettings(admin.page, group)
        await groupLib.changePostingPermissions(admin.page, 'Require Approval')

        const heldLocator = await postInGroup(poster.page, group, held)
        assert.equal(await heldLocator.count(), 1, `Expected User3's post on the group's feed for them.`)
        assert.equal((await groupModerationLib.getPostModerationStatus(heldLocator).innerText()).trim().toLowerCase(), 'pending')

        await groupLib.openGroup(reader.page, group)
        await postLib.waitForPostList(reader.page)
        assert.equal(await postLib.getPostByText(reader.page, held).count(), 0, `Expected the held post not to be published.`)

        // Anyone may post again: User3's next post is published.
        await openSettings(admin.page, group)
        await groupLib.changePostingPermissions(admin.page, 'Anyone')

        const publishedLocator = await postInGroup(poster.page, group, published)
        assert.equal(await publishedLocator.count(), 1, `Expected User3's post on the group's feed.`)
        assert.equal(await groupModerationLib.getPostModerationStatus(publishedLocator).count(), 0, `Expected the post not to be held.`)

        await groupLib.openGroup(reader.page, group)
        await postLib.waitForPostList(reader.page)
        const readerLocator = postLib.getPostByText(reader.page, published)
        assert.equal(await readerLocator.count(), 1, `Expected User2 to see the published post.`)
        assert.equal(await postLib.getPostContent(readerLocator).innerText(), published)
    })
})
