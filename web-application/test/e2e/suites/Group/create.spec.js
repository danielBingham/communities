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
 * Create Group: documentation/testing/test-cases/Group/create/
 *
 * Every case the integration tests don't cover. The groups the tests create
 * in the browser are deleted, through the API, when the file is done. A
 * group's URL is unique across the site, so each title ends in a tag of the
 * suite's (groupLib.uniqueTag()), and the URL the form makes of it ends in the
 * tag too.
 *
 * Inviting a user to a group, and accepting, belong to GroupMember: where a
 * case has a user join the parent group, it's done through the API.
 *
 * Each test is tagged with every suite it's in (see ../../lib/suites.js):
 * all of them 'full-regression', and the Smoke Test's cases 'smoke-test'
 * too.
 ******************************************************************************/

const { describe, it, before, after, afterEach } = require('node:test')
const assert = require('node:assert/strict')

const { loginAs } = require('../../../lib/authentication')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../lib/testUsers')
const { createGroup, getGroupBySlug, deleteGroup, addConfirmedMember } = require('../../../lib/groups')
const { getMedia } = require('../../../lib/fixtures/media')

const { startBrowser, stopBrowser, openAs, cleanUp } = require('../../lib/browser')
const { checkSuite } = require('../../lib/suites')
const { openPage } = require('../../lib/app')
const groupLib = require('../../lib/groups')
const groupMemberLib = require('../../lib/groupMembers')
const postLib = require('../../lib/posts')
const commentLib = require('../../lib/comments')
const mediaLib = require('../../lib/media')

// The width of the group image a group's profile shows: processing scales
// images to it.
const PROFILE_IMAGE_WIDTH = 200

describe('Create Group', function() {

    // API sessions, for setting up and cleaning up.
    let user1 = null
    let user3 = null

    // The slugs of the groups the tests create in the browser, and the
    // groups they set up through the API, to delete when the file is done.
    const createdInBrowser = []
    const setUp = []

    before(async function() {
        await startBrowser()

        await createSuiteUsers({
            'user1': { name: 'Test User1' },
            'user2': { name: 'Test User2' },
            'user3': { name: 'Test User3' }
        })

        user1 = await loginAs('user1')
        user3 = await loginAs('user3')
    })

    afterEach(async function(t) {
        await cleanUp(t)
        checkSuite(t)
    })

    after(async function() {
        await stopBrowser()

        if ( user1 ) {
            // Subgroups first: deleting a parent deletes its subgroups.
            for (const slug of createdInBrowser.reverse()) {
                const group = await getGroupBySlug(user1.session, slug)
                if ( group !== null ) {
                    await deleteGroup(user1.session, group.id)
                }
            }
            for (const group of setUp) {
                await deleteGroup(user1.session, group.id)
            }
        }
        await deleteSuiteUsers()
    })

    /**
     * Assert that the group image on `page`'s profile has been cropped: it's
     * square, at the width the profile shows it. The crop scales each side
     * on its own, and rounds, so one side can come out a pixel longer.
     *
     * @param {Page} page A window on the group's page.
     *
     * @returns {Promise<void>}
     */
    const assertImageCropped = async function(page) {
        const imageLocator = groupLib.getGroupImage(page)
        await mediaLib.waitForMedia(imageLocator)
        const size = await mediaLib.getMediaSize(imageLocator)
        assert.equal(size.width, PROFILE_IMAGE_WIDTH, `Expected the group image at the profile's width: it's ${JSON.stringify(size)}.`)
        assert.ok(Math.abs(size.height - size.width) <= 1, `Expected the group image to be square: it's ${JSON.stringify(size)}.`)
    }

    /**
     * Fill in the group form open on `page` as the Smoke Test's cases do,
     * and submit it: upload an image and crop it, enter `title` and confirm
     * the form makes `slug` of it, write about the group, choose
     * `visibility`, and leave Posting Permissions at 'Members'. Confirm the
     * new group's page shows it, with its cropped image.
     *
     * @param {Page} page A window with the group form open.
     * @param {Object} group What to create.
     * @param {string} group.title
     * @param {string} group.slug The URL the form should make of the title.
     * @param {string} group.visibility 'Public', 'Private', ...
     *
     * @returns {Promise<Group>} The group, as the API has it.
     */
    const createInForm = async function(page, { title, slug, visibility }) {
        await mediaLib.attachCroppedImage(page, getMedia('png'))
        await mediaLib.moveCropBox(page, 60, 20)

        await groupLib.getTitleField(page).fill(title)
        assert.equal(await groupLib.getUrlField(page).inputValue(), slug)

        await groupLib.getAboutField(page).fill(`All about ${title}.`)
        await groupLib.chooseVisibility(page, visibility)
        const membersLocator = groupLib.getPostingPermissionsControl(page).getByRole('radio', { name: 'Members', exact: true })
        assert.equal(await membersLocator.isChecked(), true, `Expected Posting Permissions to be 'Members' unless changed.`)

        await groupLib.submitGroupForm(page)
        createdInBrowser.push(slug)

        // The group's page: its title, and its image, cropped square.
        assert.equal(new URL(page.url()).pathname, `/group/${slug}`)
        assert.equal(await groupLib.getGroupTitle(page).innerText(), title)
        await assertImageCropped(page)

        const group = await getGroupBySlug(user1.session, slug)
        assert.notEqual(group, null, `Expected the group to exist.`)
        assert.equal(group.title, title)
        return group
    }

    /**
     * As a member of `group`, post `text` in it from its page, and wait for
     * the post to show on its feed.
     *
     * @param {Page} page A window on the group's page.
     * @param {Group} group
     * @param {string} text
     *
     * @returns {Promise<void>}
     */
    const postInGroup = async function(page, group, text) {
        await groupLib.openGroupPostForm(page, group)
        await groupLib.getGroupPostFormTextbox(page, group).fill(text)
        await postLib.submitPost(page, `/group/${group.slug}`)
        await postLib.waitForPostList(page)
        assert.equal(await postLib.getPostByText(page, text).count(), 1, `Expected the post on the group's feed.`)
    }

    /**
     * As someone who should see `group` and what's posted in it, confirm
     * they do: the group, User1's post on its feed, and its members, with
     * User1 as an admin. Then open the post from its permalink, react to it
     * and comment on it, and confirm both register.
     *
     * @param {Page} page A window of the user to check as.
     * @param {Group} group
     * @param {string} text What User1 posted in it.
     *
     * @returns {Promise<void>}
     */
    const assertCanSeeAndJoinIn = async function(page, group, text) {
        await groupLib.openGroup(page, group)
        assert.equal(await groupLib.getGroupNotFoundError(page).count(), 0, `Expected the group to be visible.`)
        assert.equal(await groupLib.getGroupTitle(page).innerText(), group.title)

        await postLib.waitForPostList(page)
        const postLocator = postLib.getPostByText(page, text)
        assert.equal(await postLocator.count(), 1, `Expected User1's post on the group's feed.`)
        assert.equal(await postLib.getPostContent(postLocator).innerText(), text)
        const id = await postLocator.getAttribute('id')
        const permalink = await postLib.getPermalink(postLocator)
        assert.equal(permalink, `/group/${group.slug}/${id}`)

        await groupMemberLib.openMemberList(page, 'Members')
        const adminLocator = groupMemberLib.getMemberBadge(page, user1.fixture)
        assert.equal(await adminLocator.count(), 1, `Expected User1 among the group's members.`)
        assert.equal(await groupMemberLib.getMemberRole(adminLocator).innerText(), 'Admin')

        // The permalink, from the post on the feed.
        await groupLib.followGroupLink(page, 'Feed')
        await postLib.waitForPostList(page)
        await postLocator.locator(`a[href="${permalink}"]`).first().click()
        await page.waitForURL((url) => url.pathname === permalink)
        await postLib.waitForPermalinkPage(page)
        const permalinkPostLocator = postLib.getPostById(page, id)
        assert.equal(await permalinkPostLocator.count(), 1, `Expected the post on its permalink.`)
        assert.equal(await postLib.getPostContent(permalinkPostLocator).innerText(), text)

        // React and comment: both still there once the page is reloaded.
        const comment = postLib.uniqueText('A comment in the group')
        await postLib.react(permalinkPostLocator, 'Like')
        await commentLib.commentOn(permalinkPostLocator, comment)

        await page.reload()
        await postLib.waitForPermalinkPage(page)
        assert.equal(await permalinkPostLocator.getByRole('button', { name: 'Like', exact: true, pressed: true }).count(), 1,
            `Expected the reaction to have registered.`)
        const commentLocator = commentLib.getCommentByText(permalinkPostLocator, comment)
        assert.equal(await commentLocator.count(), 1, `Expected the comment to have registered.`)
        assert.equal(await commentLib.getCommentContent(commentLocator).innerText(), comment)
    }

    describe('Top level Groups', function() {

        it('As a user, I can create a Public group.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
            const tag = groupLib.uniqueTag()
            const text = postLib.uniqueText('A post in a new group')
            const creator = await openAs('user1')
            const visitor = await openAs('user2')

            await openPage(creator.page, '/groups')
            await groupLib.openGroupForm(creator.page)
            const group = await createInForm(creator.page, {
                title: `Public Group ${tag}`,
                slug: `public-group-${tag.replaceAll(' ', '-')}`,
                visibility: 'Public'
            })
            assert.equal(group.type, 'open')
            assert.equal(group.postPermissions, 'members')

            await postInGroup(creator.page, group, text)

            // User2, who isn't a member, sees it all, and can react and
            // comment.
            await assertCanSeeAndJoinIn(visitor.page, group, text)
        })
    })

    describe('Subgroups', function() {

        it('As a user, I can create a Public subgroup of a Public group.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
            const tag = groupLib.uniqueTag()
            const text = postLib.uniqueText('A post in a new subgroup')
            const parent = await createGroup(user1.session, {
                type: 'open',
                postPermissions: 'members',
                title: `Public Group ${tag}`,
                slug: `public-group-${tag.replaceAll(' ', '-')}`
            })
            setUp.push(parent)
            const creator = await openAs('user1')
            const visitor = await openAs('user2')
            const parentMember = await openAs('user3')

            // From the parent's Subgroups tab.
            await groupLib.openGroup(creator.page, parent)
            await groupLib.followGroupLink(creator.page, 'Subgroups')
            await groupLib.waitForGroupList(creator.page)
            await groupLib.openSubgroupForm(creator.page, parent)
            await creator.page.getByText(`Subgroup of ${parent.title}`, { exact: true }).waitFor()

            const subgroup = await createInForm(creator.page, {
                title: `Public -> Public Group ${tag}`,
                slug: `public---public-group-${tag.replaceAll(' ', '-')}`,
                visibility: 'Public'
            })
            assert.equal(subgroup.type, 'open')
            assert.equal(subgroup.parentId, parent.id)

            await postInGroup(creator.page, subgroup, text)

            // User2, a member of neither, sees it all.
            await assertCanSeeAndJoinIn(visitor.page, subgroup, text)

            // So does User3, once they're a member of the parent.
            await addConfirmedMember(user1.session, user3.session, parent.id, user3.user.id)
            await assertCanSeeAndJoinIn(parentMember.page, subgroup, text)
        })
    })

    describe('The Group Form', function() {

        it('As a user, the create group form behaves correctly.', { tags: [ 'full-regression' ] }, async function() {
            const tag = groupLib.uniqueTag()
            const tagSlug = tag.replaceAll(' ', '-')
            const { page } = await openAs('user1')

            await openPage(page, '/groups')
            await groupLib.openGroupForm(page)

            // The URL follows the title, as letters, numbers and dashes.
            await groupLib.getTitleField(page).fill(`Hikers & Bikers, Unite! ${tag}`)
            assert.equal(await groupLib.getUrlField(page).inputValue(), `hikers--bikers-unite-${tagSlug}`)

            // Once it's edited by hand, it stays as it was edited.
            const slug = `our-own-url-${tagSlug}`
            await groupLib.getUrlField(page).fill(slug)
            await groupLib.getTitleField(page).fill(`Hikers and Bikers ${tag}`)
            assert.equal(await groupLib.getUrlField(page).inputValue(), slug)

            // An image that isn't square gets the crop tool.
            await mediaLib.attachCroppedImage(page, getMedia('png'))
            const draftLocator = mediaLib.getDraftImage(page)
            await mediaLib.waitForMedia(draftLocator)
            const draft = await mediaLib.getMediaSize(draftLocator)
            assert.notEqual(draft.width, draft.height, `The image has to be one that isn't square.`)
            assert.equal(await mediaLib.getCropBox(page).isVisible(), true, `Expected the crop tool over the image.`)

            // Drag the crop box away from the corner it starts in.
            await mediaLib.moveCropBox(page, 80, 40)
            const position = await mediaLib.getCropBoxPosition(page)
            assert.ok(position.x > 0 && position.y > 0, `Expected the crop box to have moved: ${JSON.stringify(position)}.`)
            const fileId = await mediaLib.getFileId(draftLocator)

            const cropped = page.waitForRequest((request) => request.method() === 'PATCH'
                && new URL(request.url()).pathname.endsWith(`/file/${fileId}`))
            await groupLib.chooseVisibility(page, 'Public')
            await groupLib.submitGroupForm(page)
            createdInBrowser.push(slug)

            // The image was cropped where the box was...
            const { crop } = (await cropped).postDataJSON()
            for (const side of [ 'x', 'y', 'width', 'height' ]) {
                assert.ok(Math.abs(crop[side] - position[side]) <= 1,
                    `Expected the image cropped to the box: it was cropped to ${JSON.stringify(crop)}, and the box was at ${JSON.stringify(position)}.`)
            }

            // ...and the new group shows it, cropped square.
            assert.equal(new URL(page.url()).pathname, `/group/${slug}`)
            const imageLocator = groupLib.getGroupImage(page)
            await mediaLib.waitForMedia(imageLocator)
            assert.equal(await mediaLib.getFileId(imageLocator), fileId)
            await assertImageCropped(page)
        })

        it('As a user, I cannot create a group with a URL that is already taken.', { tags: [ 'full-regression' ] }, async function() {
            const tag = groupLib.uniqueTag()
            const title = `Public Group ${tag}`
            const slug = `public-group-${tag.replaceAll(' ', '-')}`
            const existing = await createGroup(user1.session, { type: 'open', title: title, slug: slug })
            setUp.push(existing)
            const { page } = await openAs('user1')

            await openPage(page, '/groups')
            await groupLib.openGroupForm(page)
            await groupLib.getTitleField(page).fill(title)
            assert.equal(await groupLib.getUrlField(page).inputValue(), slug)
            await groupLib.chooseVisibility(page, 'Public')
            await groupLib.getSubmitButton(page).click()

            // The form says the URL is taken, and stays open.
            const errorLocator = groupLib.getFormErrorDialog(page)
            await errorLocator.waitFor()
            assert.match(await errorLocator.innerText(), /A group with that URL already exists\./)
            assert.equal(new URL(page.url()).pathname, '/groups/create')
            assert.equal(await groupLib.getUrlField(page).inputValue(), slug)

            // The URL is still the existing group's.
            const found = await getGroupBySlug(user1.session, slug)
            assert.equal(found.id, existing.id)
        })
    })
})
