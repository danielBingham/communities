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
 * Update GroupPost: documentation/testing/test-cases/GroupPost/update/
 *
 * Every case the integration tests don't cover, and the Smoke Test's check
 * that a post's menu only offers to edit it to its author. What an edit
 * changes (images, links, drafts) is in ../Post/update.spec.js. Each test
 * edits a post in a group of its own, made through the API with User1 as its
 * admin.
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
    deleteGroup,
    addConfirmedMember,
    setGroupMemberRole
} = require('../../../lib/groups')
const { createGroupPost } = require('../../../lib/posts')

const { startBrowser, stopBrowser, openAs, cleanUp } = require('../../lib/browser')
const { checkSuite } = require('../../lib/suites')
const groupLib = require('../../lib/groups')
const groupModerationLib = require('../../lib/groupModerations')
const postLib = require('../../lib/posts')

describe('Update GroupPost', function() {

    // API sessions, for setting up and cleaning up.
    let user1 = null
    let user2 = null
    let user3 = null

    // The groups the tests make, to delete when the file is done. Deleting a
    // group deletes its posts and members.
    const groups = []

    before(async function() {
        await startBrowser()

        await createSuiteUsers({
            'user1': { name: 'Test User1' },
            'user2': { name: 'Test User2' },
            'user3': { name: 'Test User3' },
            'user7': { name: 'Test User7' }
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
     * Make a Public Group of User1's, through the API, with User3 as a plain
     * member.
     *
     * @returns {Promise<Group>}
     */
    const createTestGroup = async function() {
        const title = `Public Group ${groupLib.uniqueTag()}`
        const group = await createGroup(user1.session, {
            type: 'open',
            title: title,
            slug: title.toLowerCase().replaceAll(' ', '-')
        })
        groups.push(group)

        await addConfirmedMember(user1.session, user3.session, group.id, user3.user.id)
        return group
    }

    /**
     * Post in `group`, through the API, as User3.
     *
     * @param {Group} group
     *
     * @returns {Promise<Post>}
     */
    const createUser3sPost = async function(group) {
        return await createGroupPost(user3.session, user3.user.id, group.id, group.type, {
            content: postLib.uniqueText(`User3's post`)
        })
    }

    /**
     * Open `group`'s feed and get the post with this id on it.
     *
     * @param {Page} page
     * @param {Group} group
     * @param {string} id The post's id.
     *
     * @returns {Promise<Locator>}
     */
    const openPostInGroup = async function(page, group, id) {
        await groupLib.openGroup(page, group)
        await postLib.waitForPostList(page)
        const postLocator = postLib.getPostById(page, id)
        assert.equal(await postLocator.count(), 1, `Expected the post on ${group.title}'s feed.`)
        return postLocator
    }

    it('As a post author, I can edit my own group post.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const group = await createTestGroup()
        const original = postLib.uniqueText(`User3's post`)
        const edited = postLib.uniqueText(`User3's edited post`)
        const author = await openAs('user3')
        const reader = await openAs('user7')

        // User3 posts in the group.
        await groupLib.openGroup(author.page, group)
        await groupLib.openGroupPostForm(author.page, group)
        await groupLib.getGroupPostFormTextbox(author.page, group).fill(original)
        await postLib.submitPost(author.page, `/group/${group.slug}`)
        await postLib.waitForPostList(author.page)
        const createdLocator = postLib.getPostByText(author.page, original)
        assert.equal(await createdLocator.count(), 1, `Expected the post on the group's feed.`)
        const id = await createdLocator.getAttribute('id')

        // Then they change its text. The form starts from what it says, and
        // saves to the post's permalink, which shows the edit.
        await groupLib.editGroupPost(author.page, group, createdLocator)
        const textboxLocator = groupLib.getGroupPostFormTextbox(author.page, group)
        assert.equal(await textboxLocator.inputValue(), original)
        await textboxLocator.fill(edited)
        await postLib.saveEdit(author.page)
        await postLib.waitForPermalinkPage(author.page)
        const editedLocator = postLib.getPostById(author.page, id)
        assert.equal(await postLib.getPostContent(editedLocator).innerText(), edited)
        assert.equal(await author.page.getByText(original).count(), 0)

        // User7 sees the edit in the group, and not what it said before.
        const readerLocator = await openPostInGroup(reader.page, group, id)
        assert.equal(await postLib.getPostContent(readerLocator).innerText(), edited)
        assert.equal(await reader.page.getByText(original).count(), 0)
    })

    it('A non-author cannot edit a group post.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const group = await createTestGroup()
        await addConfirmedMember(user1.session, user2.session, group.id, user2.user.id)
        await setGroupMemberRole(user1.session, group.id, user2.user.id, 'moderator')
        const post = await createUser3sPost(group)
        const moderator = await openAs('user2')
        const author = await openAs('user3')

        // User2, a moderator of the group, isn't offered to edit it.
        const moderatorLocator = await openPostInGroup(moderator.page, group, post.id)
        const moderatorItems = await groupModerationLib.getPostMenuItemNames(moderatorLocator)
        assert.equal(moderatorItems.includes('Copy Link'), true, `Expected the post's menu: ${JSON.stringify(moderatorItems)}`)
        assert.equal(moderatorItems.includes('Edit'), false, `Expected no "Edit" on someone else's post: ${JSON.stringify(moderatorItems)}`)

        // User3, its author, is.
        const authorLocator = await openPostInGroup(author.page, group, post.id)
        const authorItems = await groupModerationLib.getPostMenuItemNames(authorLocator)
        assert.equal(authorItems.includes('Edit'), true, `Expected "Edit" on one's own post: ${JSON.stringify(authorItems)}`)
    })

    it('As a post author, editing a group post does not change which group it belongs to.', { tags: [ 'full-regression' ] }, async function() {
        const group = await createTestGroup()
        const otherGroup = await createTestGroup()
        const post = await createUser3sPost(group)
        const edited = postLib.uniqueText(`User3's edited post`)
        const { page } = await openAs('user3')

        // The form says it's for the group, and offers nothing to move it
        // with: no menus, no field but its text, and no mention of the other
        // group User3 could post in.
        const postLocator = await openPostInGroup(page, group, post.id)
        await groupLib.editGroupPost(page, group, postLocator)
        const formLocator = postLib.getPostForm(page)
        const textboxLocator = groupLib.getGroupPostFormTextbox(page, group)
        assert.equal(await textboxLocator.inputValue(), post.content)
        assert.equal((await postLib.getFormVisibility(page).innerText()).trim(), 'Public')
        assert.equal(await postLib.getFormMenuButtons(page).count(), 0, `Expected no menus in the form.`)
        assert.equal(await formLocator.getByRole('combobox').count(), 1, `Expected no field to choose from but the text box.`)
        assert.equal(await formLocator.getByText(otherGroup.title).count(), 0, `Expected no other group to be offered.`)

        // Edited, it's still in the group, on its permalink...
        await textboxLocator.fill(edited)
        await postLib.saveEdit(page)
        assert.equal(new URL(page.url()).pathname, `/group/${group.slug}/${post.id}`)
        await postLib.waitForPermalinkPage(page)
        assert.equal(await postLib.getPostContent(postLocator).innerText(), edited)
        assert.equal(await postLib.getPostGroupLink(postLocator).innerText(), group.title)

        // ...and on the group's feed, and not on the other's.
        const feedLocator = await openPostInGroup(page, group, post.id)
        assert.equal(await postLib.getPostContent(feedLocator).innerText(), edited)
        assert.equal(await postLib.getPostGroupLink(feedLocator).innerText(), group.title)
        await groupLib.openGroup(page, otherGroup)
        await postLib.waitForPostList(page)
        assert.deepEqual(await postLib.getPostIds(page), [])
    })
})
