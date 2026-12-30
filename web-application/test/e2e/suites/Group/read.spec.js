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
 * Read Group: documentation/testing/test-cases/Group/read/
 *
 * Every case the integration tests don't cover. The integration tests cover
 * who may see each kind of group, and its content, at the API
 * (GroupController/getGroup.spec.js); these check the pages show what the API
 * allows. The groups, their posts and their members are set up through the
 * API.
 *
 * Each test is tagged with every suite it's in (see ../../lib/suites.js):
 * all of them 'full-regression', and the Smoke Test's cases 'smoke-test'
 * too.
 ******************************************************************************/

const { describe, it, before, after, afterEach } = require('node:test')
const assert = require('node:assert/strict')

const { loginAs } = require('../../../lib/authentication')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../lib/testUsers')
const {
    createGroup,
    createSubgroup,
    deleteGroup,
    addConfirmedMember,
    joinOpenGroup,
    setGroupMemberStatus
} = require('../../../lib/groups')
const { createGroupPost } = require('../../../lib/posts')
const { uploadMedia } = require('../../../lib/files')

const config = require('../../lib/config')
const { startBrowser, stopBrowser, openAs, cleanUp } = require('../../lib/browser')
const { checkSuite } = require('../../lib/suites')
const groupLib = require('../../lib/groups')
const postLib = require('../../lib/posts')
const mediaLib = require('../../lib/media')

describe('Read Group', function() {

    // API sessions, for setting up and cleaning up.
    let user1 = null
    let user3 = null
    let user9 = null

    // The groups, made through the API by User1, their admin. User3 is a
    // member of each, User7 of none, and User9 has been banned from the
    // Public Group.
    let publicGroup = null
    let privateGroup = null
    let hiddenGroup = null
    let image = null

    // The Public Group's subgroups, by visibility.
    let subgroups = null

    // A post of User1's in each top level group, by the group's id.
    const posts = {}

    /**
     * Make a group of User1's, through the API, with a title ending in this
     * file's tag, a short description, and a post.
     *
     * @param {string} label What to call it: 'Public Group', ...
     * @param {string} type 'open', 'private' or 'hidden'.
     * @param {string} tag From groupLib.uniqueTag().
     * @param {Object} [fields] Any other fields to give it.
     *
     * @returns {Promise<Group>}
     */
    const createTaggedGroup = async function(label, type, tag, fields = {}) {
        const title = `${label} ${tag}`
        const group = await createGroup(user1.session, {
            type: type,
            title: title,
            slug: title.toLowerCase().replaceAll(' ', '-'),
            shortDescription: `${label}, in short.`,
            ...fields
        })
        posts[group.id] = await createGroupPost(user1.session, user1.user.id, group.id, type, {
            content: postLib.uniqueText(`A post in the ${label}`)
        })
        return group
    }

    before(async function() {
        await startBrowser()

        await createSuiteUsers({
            'user1': { name: 'Test User1' },
            'user3': { name: 'Test User3' },
            'user7': { name: 'Test User7' },
            'user9': { name: 'Test User9' }
        })

        user1 = await loginAs('user1')
        user3 = await loginAs('user3')
        user9 = await loginAs('user9')

        const tag = groupLib.uniqueTag()
        image = await uploadMedia(user1.session, user1.user.id, 'image-3')
        publicGroup = await createTaggedGroup('Public Group', 'open', tag, {
            fileId: image.id,
            about: `What the Public Group is about, at length.`,
            rules: `Be kind in the Public Group.`
        })
        privateGroup = await createTaggedGroup('Private Group', 'private', tag)
        hiddenGroup = await createTaggedGroup('Hidden Group', 'hidden', tag)

        subgroups = {}
        for (const [ label, type ] of [ [ 'Public', 'open' ], [ 'Private', 'private' ], [ 'Hidden', 'hidden' ] ]) {
            const title = `Public - ${label} Group ${tag}`
            subgroups[type] = await createSubgroup(user1.session, publicGroup.id, type, {
                title: title,
                slug: title.toLowerCase().replaceAll(' ', '-')
            })
        }

        for (const group of [ publicGroup, privateGroup, hiddenGroup, ...Object.values(subgroups) ]) {
            await addConfirmedMember(user1.session, user3.session, group.id, user3.user.id)
        }

        await joinOpenGroup(user9.session, publicGroup.id, user9.user.id)
        await setGroupMemberStatus(user1.session, publicGroup.id, user9.user.id, 'banned')
    })

    afterEach(async function(t) {
        await cleanUp(t)
        checkSuite(t)
    })

    after(async function() {
        await stopBrowser()

        // Deleting a group deletes its subgroups, posts and members.
        if ( user1 ) {
            for (const group of [ publicGroup, privateGroup, hiddenGroup ]) {
                if ( group ) await deleteGroup(user1.session, group.id)
            }
        }
        await deleteSuiteUsers()
    })

    /**
     * Open `group`, and assert that its page shows it: its title and short
     * description.
     *
     * @param {Page} page
     * @param {Group} group
     *
     * @returns {Promise<void>}
     */
    const assertShowsGroup = async function(page, group) {
        await groupLib.openGroup(page, group)
        assert.equal(await groupLib.getGroupNotFoundError(page).count(), 0, `Expected ${group.title} to be visible.`)
        assert.equal(await groupLib.getGroupTitle(page).innerText(), group.title)
        assert.equal(await groupLib.getShortDescription(page), group.shortDescription)
    }

    /**
     * Assert that the group page open on `page` shows its post, on its feed.
     *
     * @param {Page} page A window on the group's page.
     * @param {Group} group
     *
     * @returns {Promise<void>}
     */
    const assertShowsPosts = async function(page, group) {
        await postLib.waitForPostList(page)
        const postLocator = postLib.getPostById(page, posts[group.id].id)
        assert.equal(await postLocator.count(), 1, `Expected the post on ${group.title}'s feed.`)
        assert.equal(await postLib.getPostContent(postLocator).innerText(), posts[group.id].content)
    }

    /**
     * Open `group`, and assert that its page is the 404, with nothing of
     * the group.
     *
     * @param {Page} page
     * @param {Group} group
     *
     * @returns {Promise<void>}
     */
    const assertGroupNotFound = async function(page, group) {
        await groupLib.openGroup(page, group)
        assert.equal(await groupLib.getGroupNotFoundError(page).isVisible(), true, `Expected the 404 for ${group.title}.`)
        assert.equal(await groupLib.getGroupTitle(page).count(), 0)
        assert.equal(await page.getByText(group.title).count(), 0)
    }

    it('As a non-member, I can find and read a Public Group but a Hidden Group is invisible to me.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const { page } = await openAs('user7')

        await assertShowsGroup(page, publicGroup)
        await assertShowsPosts(page, publicGroup)

        await assertGroupNotFound(page, hiddenGroup)
    })

    it(`As a non-member, I can read a Private Group's description but not its content.`, { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const { page } = await openAs('user7')

        await assertShowsGroup(page, privateGroup)

        // Its feed says its content is private, and shows nothing of it.
        await groupLib.getPrivateContentMessage(page).waitFor()
        assert.equal(await postLib.getPostById(page, posts[privateGroup.id].id).count(), 0)
        assert.equal(await page.getByText(posts[privateGroup.id].content).count(), 0)
    })

    it('As a member, I can read the content of every group I belong to.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const { page } = await openAs('user3')

        for (const group of [ publicGroup, privateGroup, hiddenGroup ]) {
            await assertShowsGroup(page, group)
            await assertShowsPosts(page, group)
        }
    })

    it('As a banned member, a group I have been banned from is invisible to me.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const { page } = await openAs('user9')
        await assertGroupNotFound(page, publicGroup)
    })

    it('As a user, a group page renders its profile image, title and description.', { tags: [ 'full-regression' ] }, async function() {
        const { page } = await openAs('user3')

        // The profile: its image, title and short description.
        await assertShowsGroup(page, publicGroup)
        const imageLocator = groupLib.getGroupImage(page)
        await mediaLib.waitForMedia(imageLocator)
        assert.equal(await mediaLib.getFileId(imageLocator), image.id)

        // The About tab: what it's about, and its rules.
        await groupLib.followGroupLink(page, 'About')
        await page.waitForURL((url) => url.pathname === `/group/${publicGroup.slug}/about`)
        await groupLib.getAboutSection(page, 'About This Group').waitFor()
        assert.equal(await groupLib.getAboutText(groupLib.getAboutSection(page, 'About This Group')), publicGroup.about)
        assert.equal(await groupLib.getAboutSection(page, 'Group Rules').count(), 1, `Expected the group's rules.`)
        assert.equal(await groupLib.getAboutText(groupLib.getAboutSection(page, 'Group Rules')), publicGroup.rules)
    })

    it(`As a user, a group's subgroup list only shows the subgroups I can see.`, { tags: [ 'full-regression' ] }, async function() {
        const nonMember = await openAs('user7')
        const member = await openAs('user3')

        /**
         * Open the Public Group's Subgroups tab, and get which of its
         * subgroups the list shows.
         *
         * @param {Page} page
         *
         * @returns {Promise<string[]>} The types of the subgroups shown:
         * 'open', 'private', 'hidden'.
         */
        const getShownSubgroups = async function(page) {
            await groupLib.openGroup(page, publicGroup)
            await groupLib.followGroupLink(page, 'Subgroups')
            await page.waitForURL((url) => url.pathname === `/group/${publicGroup.slug}/subgroups`)
            await groupLib.waitForGroupList(page)

            const shown = []
            for (const [ type, subgroup ] of Object.entries(subgroups)) {
                if ( await groupLib.getGroupBadge(page, subgroup).count() > 0 ) {
                    shown.push(type)
                }
            }
            return shown
        }

        // A non-member sees the Public and Private subgroups, not the
        // Hidden.
        assert.deepEqual(await getShownSubgroups(nonMember.page), [ 'open', 'private' ])

        // A member of all three sees all three.
        assert.deepEqual(await getShownSubgroups(member.page), [ 'open', 'private', 'hidden' ])
    })

    it(`As a member, the group's "More" menu offers its actions.`, { tags: [ 'full-regression' ] }, async function() {
        const member = await openAs('user3')
        const nonMember = await openAs('user7')

        /**
         * Open the Public Group, and its "More" menu, and get what's in it.
         *
         * @param {Page} page
         *
         * @returns {Promise<string[]>} The menu's items: 'About', 'Copy
         * Link', ...
         */
        const getActions = async function(page) {
            await groupLib.openGroup(page, publicGroup)
            await groupLib.openMoreMenu(page)
            return (await groupLib.getMoreMenuItems(page).allInnerTexts()).map((item) => item.trim())
        }

        assert.deepEqual(await getActions(member.page), [ 'About', 'Flag for Site Moderators', 'Copy Link', 'Leave' ])

        // Copy Link puts the group's address on the clipboard, once the page
        // may use it, as a person's browser does once they've allowed it.
        // (These are Chromium's names for it.)
        await member.context.grantPermissions([ 'clipboard-read', 'clipboard-write' ])
        await groupLib.chooseMoreAction(member.page, 'Copy Link')
        const copiedLocator = member.page.getByRole('alert').filter({ hasText: 'Link copied.' })
        await copiedLocator.waitFor()
        assert.equal(await copiedLocator.innerText(), 'Link copied.')
        const link = await member.page.evaluate(() => navigator.clipboard.readText())
        assert.equal(link, new URL(`/group/${publicGroup.slug}`, config.BASE_URL).href)

        // A non-member isn't offered "Leave".
        assert.deepEqual(await getActions(nonMember.page), [ 'About', 'Flag for Site Moderators', 'Copy Link' ])
    })

    it(`As a group admin, the group's "More" menu opens Moderation and Settings from any of the group's pages.`, { tags: [ 'full-regression' ] }, async function() {
        const admin = await openAs('user1')

        // From pages under the group's as well as its feed: a relative link
        // in the menu would be resolved from the page it's on.
        for (const tab of [ undefined, 'members', 'members/admin', 'about' ]) {
            for (const [ action, path ] of [ [ 'Moderation', 'moderation' ], [ 'Settings', 'settings' ] ]) {
                await groupLib.openGroup(admin.page, publicGroup, tab)
                const from = admin.page.url()
                await groupLib.chooseMoreAction(admin.page, action)
                await admin.page.waitForURL((url) => url.href !== from)
                assert.equal(new URL(admin.page.url()).pathname, `/group/${publicGroup.slug}/${path}`,
                    `"${action}" from /group/${publicGroup.slug}/${tab ?? ''}`)
            }
        }
    })
})
