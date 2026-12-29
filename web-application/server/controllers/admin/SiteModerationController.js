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
    PostDAO,
    PostCommentDAO,
    SiteModerationDAO,
    SiteModerationEventDAO,
    UserDAO
}  = require('@communities/backend')
const { schema } = require('@communities/shared')

const ControllerError = require('../../errors/ControllerError')
const NotFoundError = require('../../errors/NotFoundError')

module.exports = class SiteModerationController {

    constructor(core) {
        this.core = core

        this.groupDAO = new GroupDAO(core)
        this.postDAO = new PostDAO(core)
        this.postCommentDAO = new PostCommentDAO(core)
        this.siteModerationDAO = new SiteModerationDAO(core)
        this.siteModerationEventDAO = new SiteModerationEventDAO(core)
        this.userDAO = new UserDAO(core)

        this.notificationService = new NotificationService(core)
        this.permissionService = new PermissionService(core)
        this.validationService = new ValidationService(core)

        this.siteModerationSchema = new schema.SiteModerationSchema()
    }

    /**
     * Get what's being moderated, to send with the moderations: the posts,
     * comments, groups and users.
     *
     * @param {User} currentUser The user we're sending them to.
     * @param {Object} results The SiteModerations, from SiteModerationDAO.
     *
     * @returns {Promise<Object>} The relations: a dictionary, by id, for each
     * kind of entity.
     */
    async getRelations(currentUser, results, requestedRelations) {
        // Users who flag a post are sent it too, not only site moderators.
        const hiddenUserIds = await this.permissionService.getHiddenUserIdsForUser(currentUser)
        const postResults = await this.postDAO.selectPosts({
            where: `posts.site_moderation_id = ANY($1::uuid[])`,
            params: [ results.list ],
            hideReactionsFrom: hiddenUserIds
        })

        const postCommentResults = await this.postCommentDAO.selectPostComments({
            where: `post_comments.site_moderation_id = ANY($1::uuid[])`,
            params: [ results.list ]
        })

        const groupResults = await this.groupDAO.selectGroups({
            where: `groups.site_moderation_id = ANY($1::uuid[])`,
            params: [ results.list ]
        })

        const userResults = await this.userDAO.selectUsers({
            where: `users.site_moderation_id = ANY($1::uuid[])`,
            params: [ results.list ]
        })

        return {
            groups: groupResults.dictionary,
            posts: postResults.dictionary,
            postComments: postCommentResults.dictionary,
            users: userResults.dictionary
        }
    }

    async createQuery(request) {
        const query = {
            where: '',
            params: [],
            page: 1,
            order: 'site_moderation.created_date ASC',
            relations: []
        }

        if ( 'status' in request.query && request.query.status !== undefined && request.query.status !== null ) {
            const and = query.params.length > 0 ? ' AND ' : ''
            query.params.push(request.query.status)
            query.where += `${and} site_moderation.status = $${query.params.length}`
        }

        if ( 'postId' in request.query && request.query.postId !== undefined && request.query.postId !== null ) {
            const and = query.params.length > 0 ? ' AND ' : ''
            query.params.push(request.query.postId)
            query.where +=  `${and} site_moderation.post_id = $${query.params.length}`

        }

        if ( 'postCommentId' in request.query && request.query.postCommentId !== undefined && request.query.postCommentId !== null ) {
            const and = query.params.length > 0 ? ' AND ' : ''
            query.params.push(request.query.postCommentId)
            query.where += `${and} site_moderation.post_comment_id = $${query.params.length}`
        }

        if ( 'relations' in request.query && Array.isArray(request.query.relations)) {
            query.relations = [ ...request.query.relations]
        }

        return query
    }

    async getSiteModerations(request, response) {
        const currentUser = request.session.user

        if ( ! currentUser ) {
            throw new ControllerError(401, 'not-authenticated',
                `User must be authenticated to retrieve posts.`,
                `You must be authenticated to retrieve posts.`)
        }


        const canModerateSite = await this.permissionService.can(currentUser, 'moderate', 'Site')
        if ( canModerateSite !== true ) {
            throw new ControllerError(404, 'not-found',
                `User attempting to query SiteModerations without authorization.`,
                `Request for a non-existent resource.`)
        }


        const query = await this.createQuery(request)
        const results = await this.siteModerationDAO.selectSiteModerations(query)
        const meta = await this.siteModerationDAO.getSiteModerationPageMeta(query)
        const relations = await this.getRelations(currentUser, results, query.relations)

        response.status(200).json({
            dictionary: results.dictionary,
            list: results.list,
            meta: meta,
            relations: relations
        })
    }

    async postSiteModerations(request, response) {
        const currentUser = request.session.user

        if ( ! currentUser ) {
            throw new ControllerError(401, 'not-authenticated',
                `User must be authenticated to create a post.`,
                `You must must be authenticated to create a post.`)
        }

        const moderation = this.siteModerationSchema.clean(request.body)

        if ( moderation.userId !== currentUser.id ) {
            throw new ControllerError(403, 'not-authorized',
                `User(${currentUser.id}) attempting to flag as User(${moderation.userId}).`,
                `You may not flag on behalf of another user.`)
        }

        if ( moderation.status !== 'flagged' ) {
            throw new ControllerError(403, 'not-authorized',
                `User(${currentUser.id}) attempting to moderate site without permissions.`,
                `Entities must be flagged before they can be moderated.`)
        }

        if ( 'userProfileId' in moderation && currentUser.id === moderation.userProfileId ) {
            throw new ControllerError(400, 'invalid',
                `User(${currentUser.id}) attempting to flag themselves.`,
                `You cannot flag yourself.  If you'd like to remove your own profile, please delete it.`)
        }

        let existing = null
        if ( moderation.postId && ! moderation.postCommentId) {
            const canViewPost = await this.permissionService.can(currentUser, 'view', 'Post', { postId: moderation.postId })
            if ( canViewPost !== true ) {
                throw new NotFoundError(`User attempting to create moderation for post without authorization.`)
            }

            existing = await this.siteModerationDAO.getSiteModerationByPostId(moderation.postId)
        } else if ( moderation.postCommentId ) {
            const canViewPostComment = await this.permissionService.can(currentUser, 'view', 'PostComment', { postCommentId: moderation.postCommentId })
            if ( canViewPostComment !== true ) {
                throw new NotFoundError(`User attempting to create moderation for PostComment without authorization.`)
            }

            existing = await this.siteModerationDAO.getSiteModerationByPostCommentId(moderation.postCommentId)
        } else if ( moderation.groupId ) {
            const canViewGroup = await this.permissionService.can(currentUser, 'view', 'Group', { groupId: moderation.groupId })
            if ( canViewGroup !== true ) {
                throw new NotFoundError(`User attempting to create moderation for Group without authorization.`)
            }

            existing = await this.siteModerationDAO.getSiteModerationByGroupId(moderation.groupId)
        } else if ( moderation.userProfileId ) {
            const canViewUser = await this.permissionService.can(currentUser, 'view', 'User', { userId: moderation.userProfileId })
            if ( canViewUser !== true ) {
                throw new NotFoundError(`User attempting to create moderation for User without authorization.`)
            }

            existing = await this.siteModerationDAO.getSiteModerationByUserProfileId(moderation.userProfileId)
        } else {
            throw new ControllerError(400, 'invalid',
                `User(${currentUser.id}) posted an invalid moderation, nothing being moderated.`,
                `You must set either postId or postCommentId, otherwise you aren't moderating anything.`)
        }

        if ( existing !== null ) {
            throw new ControllerError(409, 'conflict',
                `SiteModeration(${existing.id}) already exists.`,
                `A SiteModeration already exists for that entity.  Please PATCH instead.`)
        }

        const validationErrors = await this.validationService.validateSiteModeration(currentUser, moderation, existing)
        if ( validationErrors.length > 0 ) {
            const errorString = validationErrors.reduce((string, error) => `${string}\n${error.message}`, '')
            const logString = validationErrors.reduce((string, error) => `${string}\n${error.log}`, '')
            throw new ControllerError(400, 'invalid',
                `User(${currentUser.id}) submitted an invalid moderation: ${logString}`,
                errorString)
        }

        await this.siteModerationDAO.insertSiteModerations(moderation)

        const entityResults = await this.siteModerationDAO.selectSiteModerations({
            where: `site_moderation.id = $1`,
            params: [ moderation.id ]
        })

        if ( entityResults.list.length <= 0 ) {
            throw new ControllerError(500, 'server-error',
                `Unable to find SiteModeration(${moderation.id}) after creation.`,
                `We encountered a bug on the server that we were unable to recover from.  Please report this bug!`)
        }

        const entity = entityResults.dictionary[entityResults.list[0]]

        // Insert the event to track the moderation history.
        await this.siteModerationEventDAO.createEventFromSiteModeration(entity.id)

        if ( entity.postId && entity.postCommentId === null ) {
            const postUpdate = {
                id: entity.postId,
                siteModerationId: entity.id
            }
            await this.postDAO.updatePost(postUpdate)
        } else if ( entity.postCommentId ) {
            const postCommentUpdate = {
                id: entity.postCommentId,
                siteModerationId: entity.id
            }
            await this.postCommentDAO.updatePostComment(postCommentUpdate)
        } else if ( entity.groupId ) {
            const groupUpdate = {
                id: entity.groupId,
                siteModerationId: entity.id
            }
            await this.groupDAO.updateGroup(groupUpdate)
        } else if ( entity.userProfileId ) {
            const userProfileUpdate = {
                id: entity.userProfileId,
                siteModerationId: entity.id,
            }
            await this.userDAO.updateUser(userProfileUpdate)
        }

        const relations = await this.getRelations(currentUser, entityResults)

        response.status(201).json({
            entity: entity,
            relations: relations
        })
    }

    async getSiteModeration(request, response) {
        const currentUser = request.session.user

        if ( ! currentUser ) {
            throw new ControllerError(401, 'not-authenticated',
                `User must be authenticated to retrieve SiteModeration.`,
                `You must be authenticated to retrieve SiteModeration.`)
        }

        const siteModerationId = request.params.id

        const results = await this.siteModerationDAO.selectSiteModerations({
            where: `site_moderation.id = $1`,
            params: [siteModerationId]
        })

        if ( results.list.length <= 0 || ! (siteModerationId in results.dictionary)) {
            throw new NotFoundError(`SiteModeration(${siteModerationId}) not found for User(${currentUser.id}).`)
        }

        const siteModeration = results.dictionary[siteModerationId]

        if ( siteModeration.postId && ! siteModeration.postCommentId) {
            const canViewPost = await this.permissionService.can(currentUser, 'view', 'Post', { postId: siteModeration.postId })
            if ( canViewPost !== true ) {
                throw new NotFoundError(`User attempting to view siteModeration for post without authorization.`)
            }
        } else if ( siteModeration.postCommentId ) {
            const canViewPostComment = await this.permissionService.can(currentUser, 'view', 'PostComment', { postCommentId: siteModeration.postCommentId })
            if ( canViewPostComment !== true ) {
                throw new NotFoundError(`User attempting to view siteModeration for PostComment without authorization.`)
            }
        } else if ( siteModeration.groupId ) {
            const canViewGroup = await this.permissionService.can(currentUser, 'view', 'Group', { groupId: siteModeration.groupId })
            if ( canViewGroup !== true ) {
                throw new NotFoundError(`User attempting to view siteModeration for Group without authorization.`)
            }
        } else if ( siteModeration.userProfileId ) {
            const canViewUser = await this.permissionService.can(currentUser, 'view', 'User', { userId: siteModeration.userProfileId })
            if ( canViewUser !== true ) {
                throw new NotFoundError(`User attempting to view siteModeration for User without authorization.`)
            }
        } else {
            request.logger.error(`Attempt to retrieve invalid SiteModeration lacking entity id.`)
            throw new NotFoundError(`Attempt to retrieve invalid SiteModeration -- no entity id.`)
        }

        const relations = await this.getRelations(currentUser, results)

        response.status(200).json({
            entity: siteModeration,
            relations: relations
        })
    }

    async patchSiteModeration(request, response) {
        const currentUser = request.session.user

        if ( ! currentUser ) {
            throw new ControllerError(401, 'not-authenticated',
                `User must be authenticated to edit a post.`,
                `You must must be authenticated to edit a post.`)
        }

        const canModerate = await this.permissionService.can(currentUser, 'moderate', 'Site')
        if ( ! canModerate ) {
            throw new ControllerError(403, 'not-authorized',
                `User(${currentUser.id}) attempting to PATCH a SiteModeration they don't have permission to edit.`,
                `You don't have permission to edit that SiteModeration.`)
        }

        const siteModerationId = this.siteModerationSchema.properties.id.clean(request.params.id)
        const siteModeration = this.siteModerationSchema.clean(request.body)

        if ( siteModeration.id !== siteModerationId ) {
            throw new ControllerError(400, 'invalid',
                `User(${currentUser.id}) submitted a SiteModeration patch with the wrong id.`,
                `You used a different SiteModeration.id in your patch and your route.  Ids must match.`)
        }

        if ( siteModeration.userId !== currentUser.id ) {
            throw new ControllerError(403, 'not-authorized',
                `User(${currentUser.id}) attempting to update SiteModeration as User(${siteModeration.userId}).`,
                `You may only update a SiteModeration as yourself.`)
        }

        const existing = await this.siteModerationDAO.getSiteModerationById(siteModerationId)
        if ( ! existing ) {
            throw new ControllerError(404, 'not-found',
                `User(${currentUser.id}) attempting to PATCH a SiteModeration that doesn't exist.`,
                `Either that SiteModeration doesn't exist or you don't have permission to see it.`)
        }

        const validationErrors = await this.validationService.validateSiteModeration(currentUser, siteModeration, existing)
        if ( validationErrors.length > 0 ) {
            const errorString = validationErrors.reduce((string, error) => `${string}\n${error.message}`, '')
            const logString = validationErrors.reduce((string, error) => `${string}\n${error.log}`, '')
            throw new ControllerError(400, 'invalid',
                `User(${currentUser.id}) submitted an invalid moderation: ${logString}`,
                errorString)
        }

        await this.siteModerationDAO.updateSiteModeration(siteModeration)

        const results = await this.siteModerationDAO.selectSiteModerations({
            where: `site_moderation.id = $1`,
            params: [ siteModerationId ]
        })

        const entity = results.dictionary[siteModerationId]
        if ( ! entity ) {
            throw new ControllerError(500, 'server-error',
                `Failed to find SiteModeration(${siteModerationId}) after update.`,
                `We hit an error in the server we were unable to recover from.  Please report as a bug!`)
        }

        if ( entity.status === 'rejected' ) {
            if ( entity.postId !== null && entity.postCommentId === null) {
                await this.notificationService.sendNotifications(
                    currentUser,
                    'SiteModeration:update:post:status:rejected:author',
                    {
                        moderation: entity
                    }
                )
            } else if ( entity.postId !== null && entity.postCommentId !== null ) {
                await this.notificationService.sendNotifications(
                    currentUser,
                    'SiteModeration:update:comment:status:rejected:author',
                    {
                        moderation: entity
                    }
                )
            }

            // TODO TECHDEBT In the future, we want auditable moderation.  For
            // now, we're just removing groups and profiles that violate the
            // terms of service. In theory we should notify users or group
            // admins of the removed profiles here, but the current moderation
            // system really needs an overhaul for that to make sense.
        }

        // Insert the event to track the moderation history.
        await this.siteModerationEventDAO.createEventFromSiteModeration(entity.id)

        const relations = await this.getRelations(currentUser, results)

        response.status(201).json({
            entity: entity,
            relations: relations
        })
    }

    async deleteSiteModeration(request, response) {
        throw new ControllerError(501, 'not-implemented',
            `DELETE not implemented for entity SiteModeration.`,
            `You cannot DELETE a SiteModeration.`)
    }
}
