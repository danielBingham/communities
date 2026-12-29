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

const {
    ValidationService,
    PermissionService,
    NotificationService,
    GroupDAO,
    GroupModerationDAO,
    GroupModerationEventDAO,
    PostDAO,
    PostCommentDAO,
    UserDAO
}  = require('@communities/backend')

const { cleaning, validation } = require('@communities/shared')

const BaseController = require('./BaseController')
const ControllerError = require('../errors/ControllerError')

module.exports = class GroupModerationController extends BaseController {

    constructor(core) {
        super(core)

        this.groupDAO = new GroupDAO(core)
        this.groupModerationDAO = new GroupModerationDAO(core)
        this.groupModerationEventDAO = new GroupModerationEventDAO(core)
        this.postDAO = new PostDAO(core)
        this.postCommentDAO = new PostCommentDAO(core)
        this.userDAO = new UserDAO(core)

        this.notificationService = new NotificationService(core)
        this.permissionService = new PermissionService(core)
        this.validationService = new ValidationService(core)
    }

    /**
     * Send a 404 for a group that doesn't exist, as for one the user can't
     * see. The permission checks need the group, and throw without it.
     *
     * @param {Object} response The response to send it on.
     * @param {string} groupId The group in the route.
     *
     * @returns {Promise<boolean>} Whether the group exists. If it doesn't,
     * the 404 has been sent.
     */
    async ensureGroupExists(response, groupId) {
        const group = await this.groupDAO.getGroupById(groupId)
        if ( group === null ) {
            this.sendUserErrors(response, 404, {
                type: 'not-found',
                log: `Group(${groupId}) not found.`,
                message: `That doesn't exist or you don't have permission to see it.`
            })
            return false
        }
        return true
    }

    /**
     * Get what's being moderated, to send with the moderations: the posts and
     * comments, and their authors.
     *
     * @param {User} currentUser The user we're sending them to.
     * @param {Object} results The GroupModerations, from GroupModerationDAO.
     *
     * @returns {Promise<Object>} The relations: a dictionary, by id, for each
     * kind of entity.
     */
    async getRelations(currentUser, results, requestedRelations) {
        const hiddenUserIds = await this.permissionService.getHiddenUserIdsForUser(currentUser)
        const postResults = await this.postDAO.selectPosts({
            where: `posts.group_moderation_id = ANY($1::uuid[])`,
            params: [ results.list ],
            hideReactionsFrom: hiddenUserIds
        })

        const postCommentResults = await this.postCommentDAO.selectPostComments({
            where: `post_comments.group_moderation_id = ANY($1::uuid[])`,
            params: [ results.list ]
        })

        const userIds = []
        for(const [id, post] of Object.entries(postResults.dictionary)) {
            userIds.push(post.userId)
        }
        for(const [id, comment] of Object.entries(postCommentResults.dictionary)) {
            userIds.push(comment.userId)
        }

        const userResults = await this.userDAO.selectUsers({
            where: `users.id = ANY($1::uuid[])`,
            params: [ userIds ]
        })

        return {
            posts: postResults.dictionary,
            postComments: postCommentResults.dictionary,
            users: userResults.dictionary
        }
    }

    /**
     * Build the query for a group's moderation queue from the request's
     * query parameters: `status` (one or several), `postId`,
     * `postCommentId`, `relations` and `page`, 20 to a page, the first by
     * default. Leaves out the moderations of posts and comments the site's
     * moderators have already removed.
     *
     * @param {string} groupId The group whose queue it is.
     * @param {Object} request The request for the queue.
     *
     * @returns {Promise<Object>} The query, for GroupModerationDAO.
     */
    async createQuery(groupId, request) {
        const query = {
            where: 'group_moderation.group_id = $1',
            params: [ groupId ],
            page: 1,
            order: 'group_moderation.created_date ASC',
            relations: []
        }

        const ignorePostResults = await this.core.database.query(`
            SELECT group_moderation.id
                FROM group_moderation
                    JOIN site_moderation ON group_moderation.post_id = site_moderation.post_id
                WHERE group_moderation.group_id = $1 AND site_moderation.status = 'rejected' AND site_moderation.post_comment_id IS NULL
        `, [ groupId ])

        const ignoreCommentResults = await this.core.database.query(`
            SELECT group_moderation.id
                FROM group_moderation
                    JOIN site_moderation ON group_moderation.post_comment_id = site_moderation.post_comment_id
                WHERE group_moderation.group_id = $1 AND site_moderation.status = 'rejected'
        `, [ groupId ])

        const ignorePostIds = ignorePostResults.rows.map((r) => r.id)
        const ignoreCommentIds = ignoreCommentResults.rows.map((r) => r.id)
        const ignoreIds = [ ...new Set([ ...ignorePostIds, ...ignoreCommentIds ])]

        const and = query.params.length > 0 ? ' AND ' : ''
        query.params.push(ignoreIds)
        query.where += `${and} group_moderation.id != ALL($${query.params.length}::uuid[])`

        if ( 'status' in request.query && request.query.status !== undefined && request.query.status !== null ) {
            if ( Array.isArray(request.query.status) ) {
                const and = query.params.length > 0 ? ' AND ' : ''
                query.params.push(request.query.status)
                query.where += `${and} group_moderation.status = ANY($${query.params.length}::group_moderation_status[])`
            } else {
                const and = query.params.length > 0 ? ' AND ' : ''
                query.params.push(request.query.status)
                query.where += `${and} group_moderation.status = $${query.params.length}`
            }
        }

        if ( 'postId' in request.query && request.query.postId !== undefined && request.query.postId !== null ) {
            const and = query.params.length > 0 ? ' AND ' : ''
            query.params.push(request.query.postId)
            query.where +=  `${and} group_moderation.post_id = $${query.params.length}`

        }

        if ( 'postCommentId' in request.query && request.query.postCommentId !== undefined && request.query.postCommentId !== null ) {
            const and = query.params.length > 0 ? ' AND ' : ''
            query.params.push(request.query.postCommentId)
            query.where += `${and} group_moderation.post_comment_id = $${query.params.length}`
        }

        if ( 'relations' in request.query && Array.isArray(request.query.relations)) {
            query.relations = [ ...request.query.relations]
        }

        if ( 'page' in request.query && parseInt(request.query.page) > 0 ) {
            query.page = parseInt(request.query.page)
        }

        return query
    }

    /**
     * Check the moderation queue's filters, which go into its query as they
     * are: each `status` is one a moderation can have, and `postId` and
     * `postCommentId` are uuids.
     *
     * @param {Object} query The request's query parameters.
     *
     * @returns {Object[]} The errors, for sendUserErrors(): none if the
     * filters are fine.
     */
    validateQuery(query) {
        const errors = []

        if ( 'status' in query && query.status !== undefined && query.status !== null ) {
            const statuses = Array.isArray(query.status) ? query.status : [ query.status ]
            for(const status of statuses) {
                if ( ! [ 'flagged', 'pending', 'approved', 'rejected' ].includes(status) ) {
                    errors.push({
                        type: 'status:invalid',
                        log: `GroupModerations queried with an invalid status.`,
                        message: `status must be one of flagged, pending, approved or rejected.`
                    })
                }
            }
        }

        if ( 'postId' in query && query.postId !== undefined && query.postId !== null ) {
            errors.push(...validation.GroupModeration.validatePostId(query.postId))
        }

        if ( 'postCommentId' in query && query.postCommentId !== undefined && query.postCommentId !== null ) {
            errors.push(...validation.GroupModeration.validatePostCommentId(query.postCommentId))
        }

        return errors
    }

    async getGroupModerations(request, response) {
        const currentUser = request.session.user
        if ( ! currentUser ) {
            this.sendUserErrors(response, 401, {
                type: 'not-authenticated',
                log: `User must be authenticated.`,
                message: `You must be authenticated.`
            })
            return
        }

        const groupId = cleaning.GroupModeration.cleanGroupId(request.params.groupId)
        const groupIdValidationErrors = validation.GroupModeration.validateGroupId(groupId)
        if ( groupIdValidationErrors.length > 0 ) {
            this.sendUserErrors(response, 400, groupIdValidationErrors)
            return
        }

        const queryValidationErrors = this.validateQuery(request.query)
        if ( queryValidationErrors.length > 0 ) {
            return this.sendUserErrors(response, 400, queryValidationErrors)
        }

        if ( ! await this.ensureGroupExists(response, groupId) ) {
            return
        }

        const canViewGroup = await this.permissionService.can(currentUser, 'view', 'Group', { groupId: groupId })
        if ( canViewGroup !== true ) {
            return this.sendUserErrors(response, 404, {
                type: 'not-found',
                log: `GroupModerations queried by User without authorization to view Group.`,
                message: `That doesn't exist or you don't have permission to see it.`
            })
        }

        const canViewGroupContent = await this.permissionService.can(currentUser, 'view', 'GroupPost', { groupId: groupId })
        if ( canViewGroupContent !== true ) {
            return this.sendUserErrors(response, 404, {
                type: 'not-found',
                log: `GroupModerations queried by User without authorization.`,
                message: `That doesn't exist or you don't have permission to see it.`
            })
        }

        const canModerateGroup = await this.permissionService.can(currentUser, 'moderate', 'Group', { groupId: groupId })
        if ( canModerateGroup !== true ) {
            this.sendUserErrors(response, 403, {
                type: 'not-authorized',
                log: `User not authorized to moderate Group(${groupId}).`,
                message: `You are not authorized to moderate that Group.`
            })
            return
        }

        const query = await this.createQuery(groupId, request)
        const results = await this.groupModerationDAO.selectGroupModerations(query)
        const meta = await this.groupModerationDAO.getGroupModerationPageMeta(query)
        const relations = await this.getRelations(currentUser, results, query.relations)

        response.status(200).json({
            dictionary: results.dictionary,
            list: results.list,
            meta: meta,
            relations: relations
        })
    }

    async postGroupModerations(request, response) {
        const currentUser = request.session.user
        if ( ! currentUser ) {
            return this.sendUserErrors(response, 401, {
                type: 'not-authenticated',
                log: `User must be authenticated.`,
                message: `You must be authenticated.`
            })
        }

        const groupId = cleaning.GroupModeration.cleanGroupId(request.params.groupId)
        const groupIdValidationErrors = validation.GroupModeration.validateGroupId(groupId)
        if ( groupIdValidationErrors.length > 0 ) {
            return this.sendUserErrors(response, 400, groupIdValidationErrors)
        }

        if ( ! await this.ensureGroupExists(response, groupId) ) {
            return
        }

        const canViewGroup = await this.permissionService.can(currentUser, 'view', 'Group', { groupId: groupId })
        if ( canViewGroup !== true ) {
            return this.sendUserErrors(response, 404, {
                type: 'not-found',
                log: `User attempting to create GroupModeration with no authorization to view Group.`,
                message: `That doesn't exist or you don't have permission to see it.`
            })
        }

        const canViewGroupContent = await this.permissionService.can(currentUser, 'view', 'GroupPost', { groupId: groupId })
        if ( canViewGroupContent !== true ) {
            return this.sendUserErrors(response, 404, {
                type: 'not-found',
                log: `User attempting to create GroupModeration with no authorization to view group.`,
                message: `That doesn't exist or you don't have permission to see it.`
            })
        }

        const groupModeration = cleaning.GroupModeration.clean(request.body)
        if ( groupModeration.groupId !== groupId ) {
            return this.sendUserErrors(response, 400, {
                type: 'groupId:invalid',
                log: `groupId in the route must match groupId in the body.`,
                message: `groupId in the route must match groupId in the body.`
            })
        }

        if ( groupModeration.userId !== currentUser.id ) {
            return this.sendUserErrors(response, 403, {
                type: 'not-authorized',
                log: `User(${currentUser.id}) attempting to flag a post as User(${groupModeration.userId}).`,
                message: `You may only flag posts as yourself.`
            })
        }

        const post = await this.postDAO.getPostById(groupModeration.postId)
        if ( post?.groupId !== groupId ) {
            return this.sendUserErrors(response, 403, {
                type: 'not-authorized',
                log: `User(${currentUser.id}) attempting to moderate a post that does not belong to this group.`,
                message: `You may only moderate posts belonging to this group.`
            })
        }

        const validationErrors = await this.validationService.validateGroupModeration(currentUser, groupModeration)
        if ( validationErrors.length > 0 ) {
            return this.sendUserErrors(response, 400, validationErrors)
        }

        let existing = null
        if ( groupModeration.postId && ! groupModeration.postCommentId) {
            existing = await this.groupModerationDAO.getGroupModerationByPostId(groupModeration.postId)
        } else if ( groupModeration.postCommentId ) {
            existing = await this.groupModerationDAO.getGroupModerationByPostCommentId(groupModeration.postCommentId)
        } else {
            return this.sendUserErrors(response, 400, {
                type: 'invalid',
                log: `User(${currentUser.id}) posted an invalid moderation, nothing being moderated.`,
                message: `You must set either postId or postCommentId, otherwise you aren't moderating anything.`
            })
        }

        if ( existing !== null ) {
            return this.sendUserErrors(response, 409, {
                type: 'conflict',
                log: `GroupModeration(${existing.id}) already exists.`,
                message: `A GroupModeration already exists for that entity.  Please PATCH instead.`
            })
        }

        await this.groupModerationDAO.insertGroupModerations(groupModeration)

        const entityResults = await this.groupModerationDAO.selectGroupModerations({
            where: `group_moderation.id = $1`,
            params: [ groupModeration.id ]
        })

        if ( entityResults.list.length <= 0 ) {
            throw new Error(`Unable to find GroupModeration(${groupModeration.id}) after creation.`)
        }

        const entity = entityResults.dictionary[entityResults.list[0]]

        // Insert the event to track the moderation history.
        await this.groupModerationEventDAO.createEventFromGroupModeration(entity.id)

        if ( entity.postId && entity.postCommentId === null) {
            const postUpdate = {
                id: entity.postId,
                groupModerationId: entity.id
            }
            await this.postDAO.updatePost(postUpdate)
        } else if ( entity.postCommentId ) {
            const postCommentUpdate = {
                id: entity.postCommentId,
                groupModerationId: entity.id
            }
            await this.postCommentDAO.updatePostComment(postCommentUpdate)
        }

        await this.notificationService.sendNotifications(
            currentUser,
            'GroupModeration:create',
            {
                moderation: entity
            }
        )

        const relations = await this.getRelations(currentUser, entityResults)

        response.status(201).json({
            entity: entity,
            relations: relations
        })
    }

    async getGroupModeration(request, response) {
        const currentUser = request.session.user
        if ( ! currentUser ) {
            return this.sendUserErrors(response, 401, {
                type: 'not-authenticated',
                log: `User must be authenticated.`,
                message: `You must be authenticated.`
            })
        }

        const groupId = cleaning.GroupModeration.cleanGroupId(request.params.groupId)
        const groupIdValidationErrors = validation.GroupModeration.validateGroupId(groupId)
        if ( groupIdValidationErrors.length > 0 ) {
            return this.sendUserErrors(response, 400, groupIdValidationErrors)
        }

        const id = cleaning.GroupModeration.cleanId(request.params.id)
        const idValidationErrors = validation.GroupModeration.validateId(id)
        if ( idValidationErrors.length > 0 ) {
            return this.sendUserErrors(response, 400, idValidationErrors)
        }

        if ( ! await this.ensureGroupExists(response, groupId) ) {
            return
        }

        const canViewGroup = await this.permissionService.can(currentUser, 'view', 'Group', { groupId: groupId })
        if ( canViewGroup !== true ) {
            return this.sendUserErrors(response, 404, {
                type: 'not-found',
                log: `GroupModeration(${id}) queried by User without authorization to view Group.`,
                message: `That doesn't exist or you don't have permission to see it.`
            })
        }

        const canViewGroupContent = await this.permissionService.can(currentUser, 'view', 'GroupPost', { groupId: groupId })
        if ( canViewGroupContent !== true ) {
            return this.sendUserErrors(response, 404, {
                type: 'not-found',
                log: `GroupModeration(${id}) queried by User without authorization.`,
                message: `That doesn't exist or you don't have permission to see it.`
            })
        }

        const results = await this.groupModerationDAO.selectGroupModerations({
            where: `group_moderation.id = $1`,
            params: [ id ]
        })

        if ( results.list.length <= 0 || ! (id in results.dictionary)) {
            return this.sendUserErrors(response, 404, {
                type: 'not-found',
                log: `GroupModeration(${id}) not found.`,
                message: `That doesn't exist or you don't have permission to see it.`
            })
        }

        const entity = results.dictionary[id]

        if ( groupId !== entity.groupId ) {
            return this.sendUserErrors(response, 404, {
                type: 'not-found',
                log: `GroupModeration(${id}) queried with different groupId.`,
                message: `That doesn't exist or you don't have permission to see it.`
            })
        }

        const relations = await this.getRelations(currentUser, results)

        response.status(200).json({
            entity: entity,
            relations: relations
        })
    }

    async patchGroupModeration(request, response) {
        const currentUser = request.session.user
        if ( ! currentUser ) {
            return this.sendUserErrors(response, 401, {
                type: 'not-authenticated',
                log: `User must be authenticated.`,
                message: `You must be authenticated.`
            })
        }

        const groupId = cleaning.GroupModeration.cleanGroupId(request.params.groupId)
        const groupIdValidationErrors = validation.GroupModeration.validateGroupId(groupId)
        if ( groupIdValidationErrors.length > 0 ) {
            return this.sendUserErrors(response, 400, groupIdValidationErrors)
        }

        const id = cleaning.GroupModeration.cleanId(request.params.id)
        const idValidationErrors = validation.GroupModeration.validateId(id)
        if ( idValidationErrors.length > 0 ) {
            return this.sendUserErrors(response, 400, idValidationErrors)
        }

        if ( ! await this.ensureGroupExists(response, groupId) ) {
            return
        }

        const canViewGroup = await this.permissionService.can(currentUser, 'view', 'Group', { groupId: groupId })
        if ( canViewGroup !== true ) {
            return this.sendUserErrors(response, 404, {
                type: 'not-found',
                log: `GroupModeration(${id}) patched by User without authorization to view Group.`,
                message: `That doesn't exist or you don't have permission to see it.`
            })
        }

        const canViewGroupContent = await this.permissionService.can(currentUser, 'view', 'GroupPost', { groupId: groupId })
        if ( canViewGroupContent !== true ) {
            return this.sendUserErrors(response, 404, {
                type: 'not-found',
                log: `GroupModeration(${id}) patched by User without authorization.`,
                message: `That doesn't exist or you don't have permission to see it.`
            })
        }

        const canModerateGroup = await this.permissionService.can(currentUser, 'moderate', 'Group', { groupId: groupId })
        if ( canModerateGroup !== true ) {
            return this.sendUserErrors(response, 403, {
                type: 'not-authorized',
                log: `User attempting to PATCH a GroupModeration they don't have permission to update.`,
                message: `You don't have permission to update that GroupModeration.`
            })
        }

        const groupModeration = cleaning.GroupModeration.clean(request.body)
        if ( groupModeration.id !== id) {
            return this.sendUserErrors(response, 400, {
                type: 'invalid',
                log: `User(${currentUser.id}) submitted a GroupModeration patch with the wrong id.`,
                message: `You used a different GroupModeration.id in your patch and your route.  Ids must match.`
            })
        }

        if ( groupModeration.userId !== currentUser.id ) {
            return this.sendUserErrors(response, 403, {
                type: 'not-authorized',
                log: `User(${currentUser.id}) attempting to submit a GroupModeration patch as User(${groupModeration.userId}).`,
                message: `You may only moderate as yourself.`
            })
        }

        const existing = await this.groupModerationDAO.getGroupModerationById(id)
        if ( existing === null ) {
            return this.sendUserErrors(response, 404, {
                type: 'not-found',
                log: `User attempting to PATCH a GroupModeration that doesn't exist.`,
                message: `That doesn't exist or you don't have permission to see it.`
            })
        }

        // Ensure that the groupId matches across existing, the submitted
        // groupModeration, and the groupId in the path.
        if ( existing.groupId !== groupModeration.groupId || existing.groupId !== groupId) {
            return this.sendUserErrors(response, 403, {
                type: 'not-authorized',
                log: `User(${currentUser.id}) attempting to update a GroupModeration's Group.`,
                message: `You may not change the group.`
            })
        }

        const post = await this.postDAO.getPostById(groupModeration.postId)
        if ( post?.groupId !== groupId ) {
            return this.sendUserErrors(response, 403, {
                type: 'not-authorized',
                log: `User(${currentUser.id}) attempting to moderate a post that does not belong to this group.`,
                message: `You may only moderate posts belonging to this group.`
            })
        }

        const validationErrors = await this.validationService.validateGroupModeration(currentUser, groupModeration, existing)
        if ( validationErrors.length > 0 ) {
            return this.sendUserErrors(response, 400, validationErrors)
        }

        await this.groupModerationDAO.updateGroupModeration(groupModeration)

        const results = await this.groupModerationDAO.selectGroupModerations({
            where: `group_moderation.id = $1`,
            params: [ id ]
        })

        const entity = results.dictionary[id]
        if ( ! entity ) {
            throw new Error(`Failed to find GroupModeration(${id}) after update.`)
        }

        if ( this.core.features.has('feat-484-find-active-groups') ) {
            if ( existing.status === 'pending' && entity.status === 'approved' ) {
                    // Update the group's tracking stats.
                await this.core.database.query(`UPDATE groups SET total_posts = total_posts+1, most_recent_post_date = now() WHERE id = $1`, [ entity.groupId ])
            }
        }

        await this.notificationService.sendNotifications(
            currentUser,
            'GroupModeration:update',
            {
                previousModeration: existing,
                moderation: entity
            }
        )

        // Insert the event to track the moderation history.
        await this.groupModerationEventDAO.createEventFromGroupModeration(entity.id)

        const relations = await this.getRelations(currentUser, results)

        response.status(201).json({
            entity: entity,
            relations: relations
        })
    }

    async deleteGroupModeration(request, response) {
        throw new ControllerError(501, 'not-implemented',
            `DELETE not implemented for entity GroupModeration.`,
            `You cannot DELETE a GroupModeration.`)
    }
}
