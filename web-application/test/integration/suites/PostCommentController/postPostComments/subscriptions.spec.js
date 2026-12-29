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

const { describe, it, before, after } = require('node:test')
const assert = require('node:assert/strict')

const { loginAs } = require('../../../../lib/authentication')
const { createPost, createGroupPost } = require('../../../../lib/posts')
const { addComment, postPostComments } = require('../../../../lib/postComments')
const { createGroup, deleteGroup, addConfirmedMember } = require('../../../../lib/groups')
const { setGroupSubscription } = require('../../../../lib/groupSubscriptions')
const { unsubscribeFromPost, isSubscribedToPost } = require('../../../../lib/postSubscriptions')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../../lib/testUsers')

// Commenting on a post subscribes the commenter to it, so they're notified of
// the comments after theirs.
//
// The author is the admin of a Public Group. `mentionsMember` and
// `unsubscribedMember` are members of it, with the notification settings
// they're named for; the commenter isn't a member.
describe('POST /post/:postId/comments', function() {

    let users = null
    let group = null

    before(async function() {
        await createSuiteUsers({
            'author': { name: 'Test Author' },
            'commenter': { name: 'Test Commenter' },
            'mentions-member': { name: 'Test Mentions Member' },
            'unsubscribed-member': { name: 'Test Unsubscribed Member' }
        })
        users = {
            author: await loginAs('author'),
            commenter: await loginAs('commenter'),
            mentionsMember: await loginAs('mentions-member'),
            unsubscribedMember: await loginAs('unsubscribed-member')
        }
        const { author, mentionsMember, unsubscribedMember } = users

        group = await createGroup(author.session, { type: 'open', postPermissions: 'anyone' })
        await addConfirmedMember(author.session, mentionsMember.session, group.id, mentionsMember.user.id)
        await setGroupSubscription(mentionsMember.session, group.id, 'mentions')
        await addConfirmedMember(author.session, unsubscribedMember.session, group.id, unsubscribedMember.user.id)
        await setGroupSubscription(unsubscribedMember.session, group.id, 'unsubscribed')
    })

    after(async function() {
        if ( group !== null ) {
            await deleteGroup(users.author.session, group.id)
        }
        await deleteSuiteUsers()
    })

    it(`Should subscribe the commenter to the post`, async function() {
        const { author, commenter } = users
        const post = await createPost(author.session, author.user.id, { visibility: 'public' })
        assert.equal(await isSubscribedToPost(commenter.session, post.id), false)

        await addComment(commenter.session, post.id, 'Subscribe me.')

        assert.equal(await isSubscribedToPost(commenter.session, post.id), true)
    })

    it(`Should NOT subscribe the commenter a second time`, async function() {
        const { author, commenter } = users
        const post = await createPost(author.session, author.user.id, { visibility: 'public' })
        const first = await postPostComments(commenter.session, post.id, { content: 'Subscribe me.' })

        const second = await postPostComments(commenter.session, post.id, { content: 'I already am.' })

        assert.equal(second.status, 201)
        assert.deepEqual(
            Object.keys(second.content.relations.postSubscriptions),
            Object.keys(first.content.relations.postSubscriptions)
        )
    })

    // What the next two do today. Whether they should is an open question: see
    // documentation/issues/PostComment/question/
    // should-commenting-resubscribe-someone-who-unsubscribed.md
    it(`Should subscribe a commenter who has unsubscribed from the post again`, async function() {
        const { author, commenter } = users
        const post = await createPost(author.session, author.user.id, { visibility: 'public' })
        await addComment(commenter.session, post.id, 'Subscribe me.')
        await unsubscribeFromPost(commenter.session, post.id)

        await addComment(commenter.session, post.id, 'One more thing.')

        assert.equal(await isSubscribedToPost(commenter.session, post.id), true)
    })

    it(`Should subscribe the post's author again when they've unsubscribed from it`, async function() {
        const { author } = users
        const post = await createPost(author.session, author.user.id, { visibility: 'public' })
        await unsubscribeFromPost(author.session, post.id)

        await addComment(author.session, post.id, 'A comment on my own post.')

        assert.equal(await isSubscribedToPost(author.session, post.id), true)
    })

    it(`Should subscribe a member of the post's group`, async function() {
        const { author, mentionsMember } = users
        const post = await createGroupPost(author.session, author.user.id, group.id, group.type)

        await addComment(mentionsMember.session, post.id, 'Subscribe me.')

        assert.equal(await isSubscribedToPost(mentionsMember.session, post.id), true)
    })

    it(`Should NOT subscribe a member who has unsubscribed from the post's group`, async function() {
        const { author, unsubscribedMember } = users
        const post = await createGroupPost(author.session, author.user.id, group.id, group.type)

        const response = await postPostComments(unsubscribedMember.session, post.id, { content: `Don't subscribe me.` })

        assert.equal(response.status, 201)
        assert.deepEqual(response.content.relations.postSubscriptions, {})
        assert.equal(await isSubscribedToPost(unsubscribedMember.session, post.id), false)
    })

    it(`Should subscribe someone who isn't a member of the post's group`, async function() {
        const { author, commenter } = users
        const post = await createGroupPost(author.session, author.user.id, group.id, group.type)

        await addComment(commenter.session, post.id, 'Subscribe me.')

        assert.equal(await isSubscribedToPost(commenter.session, post.id), true)
    })
})
