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

const Logger = require('../../../logger')
const GroupModerationNotifications = require('../../../services/notification/entities/GroupModerationNotifications')

describe('GroupModerationNotifications', function() {

    const users = {
        'moderator': { id: 'moderator', username: 'moderator', name: 'Moderator', status: 'confirmed' },
        'postAuthor': { id: 'postAuthor', username: 'postAuthor', name: 'Post Author', status: 'confirmed' },
        'commenter': { id: 'commenter', username: 'commenter', name: 'Commenter', status: 'confirmed' }
    }

    const group = { id: 'group', slug: 'a-group', title: 'A Group' }
    const post = { id: 'post', groupId: 'group', userId: 'postAuthor', content: 'A post in the group.' }
    const comment = { id: 'comment', postId: 'post', userId: 'commenter', content: 'A comment on the post in the group.' }

    /**
     * Make a GroupModerationNotifications with its DAOs and permissions
     * stubbed, and a notification worker that records what it's asked to
     * send.
     *
     * @param {string[]} [cannotView=[]] The ids of the users who can't view
     * the post.
     *
     * @returns {Array} [ notifications, notificationWorker ]
     */
    const getNotifications = function(cannotView = []) {
        const logger = new Logger()
        logger.level = -1
        const core = { logger: logger, config: { host: 'https://localhost:3000' } }

        const notificationWorker = { createNotification: jest.fn(async () => {}) }
        const notifications = new GroupModerationNotifications(core, notificationWorker)

        notifications.permissionService = {
            can: jest.fn(async (user) => ! cannotView.includes(user.id))
        }
        notifications.postDAO = { getPostById: jest.fn(async () => ({ ...post })) }
        notifications.postCommentDAO = { getPostCommentById: jest.fn(async () => ({ ...comment })) }
        notifications.groupDAO = { getGroupById: jest.fn(async () => ({ ...group })) }
        notifications.userDAO = { getUserById: jest.fn(async (id) => ({ ...users[id] })) }

        return [ notifications, notificationWorker ]
    }

    /**
     * A moderation's update, from `previous` to `status`.
     *
     * @param {Object} about
     * @param {string|null} about.postCommentId The comment moderated, or null
     * for the post.
     * @param {string} about.previous The status it had before.
     * @param {string} about.status The status it has now.
     *
     * @returns {Object} The context GroupModerationNotifications.update() is
     * given.
     */
    const getContext = function({ postCommentId, previous, status }) {
        const moderation = {
            id: 'moderation',
            userId: 'moderator',
            groupId: 'group',
            postId: 'post',
            postCommentId: postCommentId,
            reason: 'Against the rules.'
        }
        return {
            previousModeration: { ...moderation, status: previous },
            moderation: { ...moderation, status: status }
        }
    }

    describe('update()', function() {
        it('Should notify a comment\'s author when it\'s rejected', async function() {
            const [ notifications, notificationWorker ] = getNotifications()
            const context = getContext({ postCommentId: 'comment', previous: 'flagged', status: 'rejected' })

            await notifications.update(users['moderator'], 'GroupModeration:update', context, {})

            expect(notificationWorker.createNotification).toHaveBeenCalledTimes(1)
            const [ userId, type, sent ] = notificationWorker.createNotification.mock.calls[0]
            expect(userId).toBe('commenter')
            expect(type).toBe('GroupModeration:update:comment:status:rejected:author')
            expect(sent.commentIntro).toBe(comment.content)
            expect(sent.path).toBe('/group/a-group/post')
        })

        it('Should not notify a comment\'s author who can no longer view the post', async function() {
            const [ notifications, notificationWorker ] = getNotifications([ 'commenter' ])
            const context = getContext({ postCommentId: 'comment', previous: 'flagged', status: 'rejected' })

            await notifications.update(users['moderator'], 'GroupModeration:update', context, {})

            expect(notificationWorker.createNotification).not.toHaveBeenCalled()
        })

        it('Should notify a post\'s author, and not the comment\'s, when the post is rejected', async function() {
            const [ notifications, notificationWorker ] = getNotifications()
            const context = getContext({ postCommentId: null, previous: 'flagged', status: 'rejected' })

            await notifications.update(users['moderator'], 'GroupModeration:update', context, {})

            expect(notificationWorker.createNotification).toHaveBeenCalledTimes(1)
            const [ userId, type ] = notificationWorker.createNotification.mock.calls[0]
            expect(userId).toBe('postAuthor')
            expect(type).toBe('GroupModeration:update:post:status:rejected:author')
        })

        it('Should not notify anyone when a flagged comment is approved', async function() {
            const [ notifications, notificationWorker ] = getNotifications()
            const context = getContext({ postCommentId: 'comment', previous: 'flagged', status: 'approved' })

            await notifications.update(users['moderator'], 'GroupModeration:update', context, {})

            expect(notificationWorker.createNotification).not.toHaveBeenCalled()
        })
    })
})
