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
 * Delete Group: documentation/testing/test-cases/Group/delete/
 *
 * Every case the integration tests don't cover. They cover what deleting a
 * group takes with it, in the database (GroupController/deleteGroup.spec.js);
 * these check it's gone from the pages. Each test deletes a group of its own,
 * made through the API with User1 as its admin, with its posts, comments and
 * reactions.
 *
 * Each test is tagged with every suite it's in (see ../../lib/suites.js):
 * all of them 'full-regression', and the Smoke Test's cases 'smoke-test'
 * too.
 ******************************************************************************/

const { describe, it, before, after, afterEach } = require('node:test')
const assert = require('node:assert/strict')

const { loginAs } = require('../../../lib/authentication')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../lib/testUsers')
const { createGroup, getGroup, deleteGroup, addConfirmedMember } = require('../../../lib/groups')
const { createGroupPost } = require('../../../lib/posts')
const { addComment } = require('../../../lib/postComments')
const { addReaction } = require('../../../lib/postReactions')

const { startBrowser, stopBrowser, openAs, cleanUp } = require('../../lib/browser')
const { checkSuite } = require('../../lib/suites')
const { openPage } = require('../../lib/app')
const groupLib = require('../../lib/groups')
const postLib = require('../../lib/posts')
const commentLib = require('../../lib/comments')

describe('Delete Group', function() {

    // API sessions, for setting up and cleaning up.
    let user1 = null
    let user3 = null

    // The groups the tests delete, to delete when the file is done if a
    // test didn't.
    const groups = []

    before(async function() {
        await startBrowser()

        await createSuiteUsers({
            'user1': { name: 'Test User1' },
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
            for (const group of groups) {
                if ( (await getGroup(user1.session, group.id)).ok ) {
                    await deleteGroup(user1.session, group.id)
                }
            }
        }
        await deleteSuiteUsers()
    })

    /**
     * Make a Public group of User1's to delete, through the API, with User3
     * as a member, and a post of User1's in it.
     *
     * @returns {Promise<Object>} { group, post }
     */
    const createGroupToDelete = async function() {
        const title = `Public Group ${groupLib.uniqueTag()}`
        const group = await createGroup(user1.session, {
            type: 'open',
            title: title,
            slug: title.toLowerCase().replaceAll(' ', '-')
        })
        groups.push(group)
        await addConfirmedMember(user1.session, user3.session, group.id, user3.user.id)

        const post = await createGroupPost(user1.session, user1.user.id, group.id, 'open', {
            content: postLib.uniqueText('A post in a doomed group')
        })
        return { group: group, post: post }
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
        await page.getByRole('button', { name: 'Delete Group', exact: true }).waitFor()
    }

    /**
     * Open `path`, a group's page or a page in it, and assert it's the 404,
     * with nothing of the group, or of `post`, on it. (The header's closed
     * notification menu can still have them, hidden: a member is told of
     * posts in their groups.)
     *
     * @param {Page} page
     * @param {string} path
     * @param {Group} group
     * @param {Post} post A post that was in the group.
     *
     * @returns {Promise<void>}
     */
    const assertGone = async function(page, path, group, post) {
        await openPage(page, path)
        await groupLib.waitForGroupPage(page)
        assert.equal(await groupLib.getGroupNotFoundError(page).isVisible(), true, `Expected the 404 on ${path}.`)
        assert.equal(await page.getByText(group.title).filter({ visible: true }).count(), 0)
        assert.equal(await postLib.getPostById(page, post.id).count(), 0)
        assert.equal(await page.getByText(post.content).filter({ visible: true }).count(), 0)
    }

    it('As a group admin, I can delete a group and all of its content goes with it.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
        const { group, post } = await createGroupToDelete()
        const comment = await addComment(user3.session, post.id, postLib.uniqueText('A comment in a doomed group'))
        await addReaction(user3.session, post.id, 'like')
        const admin = await openAs('user1')
        const member = await openAs('user3')
        const permalink = `/group/${group.slug}/${post.id}`

        // User3 sees the post, with their comment, before.
        await openPage(member.page, permalink)
        await postLib.waitForPermalinkPage(member.page)
        const postLocator = postLib.getPostById(member.page, post.id)
        assert.equal(await postLocator.count(), 1, `Expected the post on its permalink.`)
        assert.equal(await commentLib.getCommentById(postLocator, comment.id).count(), 1, `Expected User3's comment on the post.`)

        // User1 deletes the group.
        await openSettings(admin.page, group)
        await groupLib.deleteGroup(admin.page)
        assert.equal((await getGroup(user1.session, group.id)).status, 404, `Expected the group to be deleted.`)

        await assertGone(admin.page, `/group/${group.slug}`, group, post)

        // For User3, the group and the post are gone, comment and all.
        await assertGone(member.page, `/group/${group.slug}`, group, post)
        await assertGone(member.page, permalink, group, post)
        assert.equal(await member.page.getByText(comment.content).filter({ visible: true }).count(), 0)
    })

    it('As a group admin, deleting a group asks me to confirm first.', { tags: [ 'full-regression' ] }, async function() {
        const { group } = await createGroupToDelete()
        const { page } = await openAs('user1')
        const questionLocator = groupLib.getDeleteGroupDialog(page)

        await openSettings(page, group)
        await page.getByRole('button', { name: 'Delete Group', exact: true }).click()

        // It asks. Cancel: the group stays.
        await questionLocator.waitFor()
        assert.equal(await questionLocator.isVisible(), true, `Expected to be asked whether to delete the group.`)
        await questionLocator.getByRole('button', { name: 'Cancel', exact: true }).click()
        await questionLocator.waitFor({ state: 'detached' })
        assert.equal(new URL(page.url()).pathname, `/group/${group.slug}/settings`)

        await groupLib.openGroup(page, group)
        assert.equal(await groupLib.getGroupNotFoundError(page).count(), 0, `Expected the group to stay.`)
        assert.equal(await groupLib.getGroupTitle(page).innerText(), group.title)
    })

    it('As a group admin, deleting a group removes it from my Groups list and my feed.', { tags: [ 'full-regression' ] }, async function() {
        const { group, post } = await createGroupToDelete()
        const { page } = await openAs('user1')
        const badgeLocator = groupLib.getGroupBadge(page, group)
        const postLocator = postLib.getPostById(page, post.id)

        // Before: the group's in Your Groups, and its post in the feed.
        await openPage(page, '/groups')
        await groupLib.waitForGroupList(page)
        assert.equal(await badgeLocator.count(), 1, `Expected the group in Your Groups.`)

        await openPage(page, '/')
        await postLib.waitForPostList(page)
        assert.equal(await postLocator.count(), 1, `Expected the group's post in the feed.`)
        assert.equal(await postLib.getPostContent(postLocator).innerText(), post.content)

        // Once it's deleted, Your Groups no longer has it...
        await openSettings(page, group)
        await groupLib.deleteGroup(page)
        await openPage(page, '/groups')
        await groupLib.waitForGroupList(page)
        assert.equal(await badgeLocator.count(), 0, `Expected the group gone from Your Groups.`)

        // ...and nor does the feed have its post.
        await openPage(page, '/')
        await postLib.waitForPostList(page)
        assert.equal(await postLocator.count(), 0, `Expected the group's post gone from the feed.`)
        assert.equal(await page.getByText(post.content).filter({ visible: true }).count(), 0)
    })
})
