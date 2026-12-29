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

const { loginAs } = require('../../../lib/authentication')
const { fetchEndpoint } = require('../../../lib/fetchEndpoint')
const { createGroup, deleteGroup } = require('../../../lib/groups')
const {
    flagBody,
    postGroupModerations,
    getGroupModeration,
    getGroupModerations
} = require('../../../lib/groupModerations')
const { getPost, patchPost, createPost, createGroupPost } = require('../../../lib/posts')
const {
    getPostComments,
    postPostComments,
    getPostComment,
    patchPostComment,
    deletePostComment
} = require('../../../lib/postComments')
const {
    addReaction,
    postPostReactions,
    patchPostReaction,
    deletePostReaction
} = require('../../../lib/postReactions')
const { blockUser } = require('../../../lib/relationships')
const { postSiteModerations, getSiteModeration } = require('../../../lib/siteModerations')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../lib/testUsers')

// A user doesn't see the reactions of anyone they've blocked, or who has
// blocked them. PostReactions reach the client two ways: as the
// `postReactions` relation of the posts they're on, and as the ids in each
// post's `reactions`, which every endpoint that sends a post sends.
//
// Everyone but the author reacts to the author's posts. Then the viewer blocks
// `blocked`, and `blocker` blocks the viewer. The site moderator has a block
// with `blocker` too.
describe('PostReactions across a block', function() {

    let users = null
    let group = null

    // The author's posts, by what they're for, and who reacted to each:
    // `reactions.feed.viewer` is the viewer's PostReaction on `posts.feed`.
    const posts = {}
    const reactions = {}

    /**
     * React to `post` as each of `reactors`, and record the reactions.
     *
     * @param {string} name What to call the post in `posts` and `reactions`.
     * @param {Post} post
     * @param {string[]} reactors The keys, in `users`, of who reacts.
     *
     * @returns {Promise<void>}
     */
    const addPost = async function(name, post, reactors) {
        posts[name] = post
        reactions[name] = {}
        for(const reactor of reactors) {
            reactions[name][reactor] = await addReaction(users[reactor].session, post.id, 'like')
        }
    }

    /**
     * Check that a post was sent with these users' reactions, and no others.
     *
     * @param {Object} response The response to check the status of.
     * @param {Post} post The post, from wherever the response has it.
     * @param {string} name The post's name in `reactions`.
     * @param {string[]} reactors The keys of whose reactions it should have.
     *
     * @returns {void}
     */
    const assertHasReactionsFrom = function(response, post, name, reactors) {
        assert.equal(response.ok, true, `${response.status} ${JSON.stringify(response.content)}`)
        assert.deepEqual(
            [ ...post.reactions ].sort(),
            reactors.map((reactor) => reactions[name][reactor].id).sort()
        )
    }

    /**
     * Check that a response's `postReactions` relation has these users'
     * reactions to a post, and no others.
     *
     * @param {Object} response
     * @param {string} name The post's name in `reactions`.
     * @param {string[]} reactors The keys of whose reactions it should have.
     *
     * @returns {void}
     */
    const assertRelationsAreFrom = function(response, name, reactors) {
        const sent = Object.values(response.content.relations.postReactions)
            .filter((reaction) => reaction.postId === posts[name].id)
        assert.deepEqual(
            sent.map((reaction) => reaction.userId).sort(),
            reactors.map((reactor) => users[reactor].user.id).sort()
        )
    }

    before(async function() {
        await createSuiteUsers({
            'author': { name: 'Test Author' },
            'viewer': { name: 'Test Viewer' },
            'blocked': { name: 'Test Blocked' },
            'blocker': { name: 'Test Blocker' },
            'bystander': { name: 'Test Bystander' },
            'site-moderator': { name: 'Test Site Moderator', siteRole: 'moderator' }
        })
        users = {
            author: await loginAs('author'),
            viewer: await loginAs('viewer'),
            blocked: await loginAs('blocked'),
            blocker: await loginAs('blocker'),
            bystander: await loginAs('bystander'),
            siteModerator: await loginAs('site-moderator')
        }
        const { author, viewer, blocked, blocker, siteModerator } = users

        // The viewer owns the group, so they can see its moderations.
        group = await createGroup(viewer.session)

        const everyone = [ 'viewer', 'blocked', 'blocker', 'bystander' ]
        const others = [ 'blocked', 'blocker', 'bystander' ]
        await addPost('feed', await createPost(author.session, author.user.id, { visibility: 'public' }), everyone)
        await addPost('unreacted', await createPost(author.session, author.user.id, { visibility: 'public' }), others)
        await addPost('group', await createGroupPost(author.session, author.user.id, group.id), others)
        await addPost('viewers', await createPost(viewer.session, viewer.user.id, { visibility: 'public' }), others)

        await blockUser(viewer.session, viewer.user.id, blocked.user.id)
        await blockUser(blocker.session, blocker.user.id, viewer.user.id)
        // Users aren't meant to be able to block site moderators, so the
        // site moderator makes this one.
        await blockUser(siteModerator.session, siteModerator.user.id, blocker.user.id)
    })

    after(async function() {
        if ( group !== null ) {
            await deleteGroup(users.viewer.session, group.id)
        }
        await deleteSuiteUsers()
    })

    // The two endpoints that send `postReactions`.
    const endpoints = [
        {
            name: 'GET /post/:id',
            get: (session) => getPost(session, posts.feed.id),
            getSentPost: (content) => content.entity
        },
        {
            name: 'GET /posts',
            get: (session) => fetchEndpoint('GET', `/posts?userId=${encodeURIComponent(users.author.user.id)}`, { session: session }),
            getSentPost: (content) => content.dictionary[posts.feed.id]
        }
    ]

    // Who sees whose reactions to the author's post.
    const views = [
        {
            name: `Should leave out reactions from users the viewer has blocked, or who have blocked them`,
            as: 'viewer',
            sees: [ 'viewer', 'bystander' ]
        },
        {
            name: `Should leave out the viewer's reaction for a user they've blocked`,
            as: 'blocked',
            sees: [ 'blocked', 'blocker', 'bystander' ]
        },
        {
            name: `Should leave out the viewer's reaction for a user who has blocked them`,
            as: 'blocker',
            sees: [ 'blocked', 'blocker', 'bystander' ]
        },
        {
            name: `Should send every reaction to a user who isn't part of a block`,
            as: 'bystander',
            sees: [ 'viewer', 'blocked', 'blocker', 'bystander' ]
        },
        {
            name: `Should send every reaction to the post's author`,
            as: 'author',
            sees: [ 'viewer', 'blocked', 'blocker', 'bystander' ]
        },
        {
            name: `Should send every reaction to a Site moderator, blocks or not`,
            as: 'siteModerator',
            sees: [ 'viewer', 'blocked', 'blocker', 'bystander' ]
        }
    ]

    for(const endpoint of endpoints) {
        describe(endpoint.name, function() {
            for(const view of views) {
                it(view.name, async function() {
                    const response = await endpoint.get(users[view.as].session)

                    assertHasReactionsFrom(response, endpoint.getSentPost(response.content), 'feed', view.sees)
                    assertRelationsAreFrom(response, 'feed', view.sees)
                })
            }
        })
    }

    describe('The other Post endpoints', function() {

        it(`Should leave them out of a post the viewer edits`, async function() {
            const { viewer } = users

            const response = await patchPost(viewer.session, posts.viewers.id, { id: posts.viewers.id, content: 'Edited.' })

            assertHasReactionsFrom(response, response.content.entity, 'viewers', [ 'bystander' ])
            assertRelationsAreFrom(response, 'viewers', [ 'bystander' ])
        })

        it(`Should leave them out of a post the viewer shares`, async function() {
            const { viewer } = users

            const response = await fetchEndpoint('POST', '/posts', {
                session: viewer.session,
                body: {
                    type: 'feed',
                    visibility: 'public',
                    userId: viewer.user.id,
                    sharedPostId: posts.feed.id,
                    content: 'Look at this.'
                }
            })
            assertHasReactionsFrom(response, response.content.relations.posts[posts.feed.id], 'feed', [ 'viewer', 'bystander' ])

            const getResponse = await getPost(viewer.session, response.content.entity.id)
            assertHasReactionsFrom(getResponse, getResponse.content.relations.posts[posts.feed.id], 'feed', [ 'viewer', 'bystander' ])
        })
    })

    describe('The PostReaction endpoints', function() {

        it(`Should leave them out when the viewer reacts, changes their reaction and removes it`, async function() {
            const { viewer } = users
            const postId = posts.unreacted.id

            const postResponse = await postPostReactions(viewer.session, postId, { reaction: 'like' })
            reactions.unreacted.viewer = postResponse.content.entity
            assertHasReactionsFrom(postResponse, postResponse.content.relations.posts[postId], 'unreacted', [ 'viewer', 'bystander' ])

            const patchResponse = await patchPostReaction(viewer.session, postId, { reaction: 'dislike' })
            assertHasReactionsFrom(patchResponse, patchResponse.content.relations.posts[postId], 'unreacted', [ 'viewer', 'bystander' ])

            const deleteResponse = await deletePostReaction(viewer.session, postId)
            assertHasReactionsFrom(deleteResponse, deleteResponse.content.relations.posts[postId], 'unreacted', [ 'bystander' ])
        })
    })

    describe('The PostComment endpoints', function() {

        it(`Should leave them out when the viewer comments, reads, edits and deletes`, async function() {
            const { viewer } = users
            const postId = posts.feed.id
            const sees = [ 'viewer', 'bystander' ]

            const postResponse = await postPostComments(viewer.session, postId, { content: 'A comment.' })
            assertHasReactionsFrom(postResponse, postResponse.content.relations.posts[postId], 'feed', sees)
            const comment = postResponse.content.entity

            const listResponse = await getPostComments(viewer.session, postId)
            assertHasReactionsFrom(listResponse, listResponse.content.relations.posts[postId], 'feed', sees)

            const getResponse = await getPostComment(viewer.session, postId, comment.id)
            assertHasReactionsFrom(getResponse, getResponse.content.relations.posts[postId], 'feed', sees)

            const patchResponse = await patchPostComment(viewer.session, postId, comment.id, { id: comment.id, content: 'Edited.' })
            assertHasReactionsFrom(patchResponse, patchResponse.content.relations.posts[postId], 'feed', sees)

            const deleteResponse = await deletePostComment(viewer.session, postId, comment.id)
            assertHasReactionsFrom(deleteResponse, deleteResponse.content.relations.posts[postId], 'feed', sees)
        })
    })

    describe('The moderation endpoints', function() {

        it(`Should leave them out of a post flagged for a group the viewer moderates`, async function() {
            const { viewer } = users
            const postId = posts.group.id

            const postResponse = await postGroupModerations(viewer.session, group.id, flagBody(viewer.user.id, group.id, postId))
            assertHasReactionsFrom(postResponse, postResponse.content.relations.posts[postId], 'group', [ 'bystander' ])

            const getResponse = await getGroupModeration(viewer.session, group.id, postResponse.content.entity.id)
            assertHasReactionsFrom(getResponse, getResponse.content.relations.posts[postId], 'group', [ 'bystander' ])

            const listResponse = await getGroupModerations(viewer.session, group.id)
            assertHasReactionsFrom(listResponse, listResponse.content.relations.posts[postId], 'group', [ 'bystander' ])
        })

        it(`Should leave them out of a post the viewer flags for the site`, async function() {
            const { viewer, siteModerator } = users
            const postId = posts.unreacted.id

            const postResponse = await postSiteModerations(viewer.session, { userId: viewer.user.id, status: 'flagged', postId: postId })
            assertHasReactionsFrom(postResponse, postResponse.content.relations.posts[postId], 'unreacted', [ 'bystander' ])

            const moderationId = postResponse.content.entity.id
            const getResponse = await getSiteModeration(viewer.session, moderationId)
            assertHasReactionsFrom(getResponse, getResponse.content.relations.posts[postId], 'unreacted', [ 'bystander' ])

            const moderatorResponse = await getSiteModeration(siteModerator.session, moderationId)
            assertHasReactionsFrom(moderatorResponse, moderatorResponse.content.relations.posts[postId], 'unreacted', [ 'blocked', 'blocker', 'bystander' ])
        })
    })
})
