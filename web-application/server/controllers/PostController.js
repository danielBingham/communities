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
    FileService,
    LinkPreviewService,
    PermissionService,
    NotificationService,
    ValidationService,

    CommentReactionDAO,
    FileDAO,
    GroupDAO,
    GroupMemberDAO,
    GroupModerationDAO,
    GroupModerationEventDAO,
    GroupSubscriptionDAO,
    LinkPreviewDAO,
    PostDAO,
    PostCommentDAO,
    PostReactionDAO,
    PostSubscriptionDAO,
    SiteModerationDAO,
    UserDAO
} = require('@communities/backend')

const { lib, cleaning, validation } = require('@communities/shared')

const ControllerError = require('../errors/ControllerError')

module.exports = class PostController {

    constructor(core) {
        this.core = core

        this.commentReactionDAO = new CommentReactionDAO(core)
        this.fileDAO = new FileDAO(core)
        this.groupDAO = new GroupDAO(core)
        this.groupMemberDAO = new GroupMemberDAO(core)
        this.groupModerationDAO = new GroupModerationDAO(core)
        this.groupModerationEventDAO = new GroupModerationEventDAO(core)
        this.groupSubscriptionDAO = new GroupSubscriptionDAO(core)
        this.linkPreviewDAO = new LinkPreviewDAO(core)
        this.postDAO = new PostDAO(core)
        this.postCommentDAO = new PostCommentDAO(core)
        this.postReactionDAO = new PostReactionDAO(core)
        this.postSubscriptionDAO = new PostSubscriptionDAO(core)
        this.siteModerationDAO = new SiteModerationDAO(core)
        this.userDAO = new UserDAO(core)

        this.fileService = new FileService(core)
        this.linkPreviewService = new LinkPreviewService(core)
        this.notificationService = new NotificationService(core)
        this.permissionService = new PermissionService(core)
        this.validationService = new ValidationService(core)
    }

    /**
     * Get what the client needs to show the posts: their comments, reactions,
     * files, link previews, authors, groups and moderations, the posts they
     * share, and the user's own subscriptions and memberships.  Leaves out what
     * comes from users on the other side of a block with the user.
     *
     * @param {User} currentUser The user we're sending them to.
     * @param {Object} results The Posts, from PostDAO.
     *
     * @returns {Promise<Object>} The relations: a dictionary, by id, for each
     * kind of entity.
     */
    async getRelations(currentUser, results, requestedRelations) {
        const blockIds = await this.permissionService.getHiddenUserIdsForUser(currentUser)

        // We only need these for the initial posts.  These are not displayed on Shared Posts.
        //
        const postCommentResults = await this.postCommentDAO.selectPostComments({
            where: `post_comments.post_id = ANY($1::uuid[]) AND post_comments.user_id != ALL($2::uuid[])`,
            params: [results.list, blockIds]
        })

        const postReactionResults = await this.postReactionDAO.selectPostReactions({
            where: `post_reactions.post_id = ANY($1::uuid[]) AND post_reactions.user_id != ALL($2::uuid[])`,
            params: [results.list, blockIds]
        })

        const postSubscriptionResults = await this.postSubscriptionDAO.selectPostSubscriptions({
            where: `post_subscriptions.post_id = ANY($1::uuid[]) AND post_subscriptions.user_id = $2`,
            params: [results.list, currentUser.id]
        })

        // Get the Shared Posts as relations.
        const sharedPostIds = []
        for(const postId of results.list) {
            const post = results.dictionary[postId]
            if ( post.sharedPostId !== null ) {
                sharedPostIds.push(post.sharedPostId)
            }
        }
        // By including the `visbility` check here, we ensure that any shared
        // posts we pull are genuinely public and shareable. Any that have been
        // flipped to 'private' won't be loaded as a relation, which will force
        // the frontend to retrieve them through GET /post which reapplies the
        // per post permission controls.
        const sharedPostResults = await this.postDAO.selectPosts({
            where: `posts.id = ANY($1::uuid[]) AND posts.visibility = 'public' AND posts.user_id != ALL($2::uuid[])`,
            params: [ sharedPostIds, blockIds ],
            hideReactionsFrom: blockIds
        })

        // These will be displayed on Shared Posts, so we need to retrieve them
        // both for the top level posts and the shared posts.
        const userIds = []
        for (const postId of results.list) {
            const post = results.dictionary[postId]

            userIds.push(post.userId)
        }
        for(const postId of sharedPostResults.list) {
            const post = sharedPostResults.dictionary[postId]
            userIds.push(post.userId)
        }


        let fileDictionary = {}
        const fileIds = []
        for (const postId of results.list) {
            const post = results.dictionary[postId]
            if ( post.files?.length > 0) {
                fileIds.push(...post.files)
            }
        }
        for(const postId of sharedPostResults.list) {
            const post = sharedPostResults.dictionary[postId]
            if ( post.files?.length > 0) {
                fileIds.push(...post.files)
            }
        }
        const postFileResults = await this.fileDAO.selectFiles({
            where: `files.id = ANY($1::uuid[]) AND files.user_id != ALL($2::uuid[])`,
            params: [fileIds, blockIds]
        })

        fileDictionary = postFileResults.dictionary

        const linkPreviewIds = []
        for(const postId of results.list) {
            const post = results.dictionary[postId]
            if ( post.linkPreviewId !== null ) {
                linkPreviewIds.push(post.linkPreviewId)
            }
        }
        for(const postId of sharedPostResults.list) {
            const post = sharedPostResults.dictionary[postId]
            if ( post.linkPreviewId !== null ) {
                linkPreviewIds.push(post.linkPreviewId)
            }
        }
        const linkPreviewResults = await this.linkPreviewDAO.selectLinkPreviews({
            where: `link_previews.id = ANY($1::uuid[])`,
            params: [ linkPreviewIds ]
        })
        const userResults = await this.userDAO.selectUsers({ where: `users.id = ANY($1::uuid[]) AND users.id != ALL($2::uuid[])`, params: [userIds, blockIds]})

        // ==== Group ====
        const groupIds = []
        for (const postId of results.list) {
            const post = results.dictionary[postId]
            groupIds.push(post.groupId)
        }
        const groupResults = await this.groupDAO.selectGroups({
            where: `groups.id = ANY($1::uuid[])`,
            params: [groupIds]
        })

        const groupMemberResults = await this.groupMemberDAO.selectGroupMembers({
            where: `group_members.group_id = ANY($1::uuid[]) AND group_members.user_id = $2`,
            params: [groupIds, currentUser.id]
        })


        // ==== SiteModeration ====
        const siteModerationResults = await this.siteModerationDAO.selectSiteModerations({
            where: `site_moderation.post_id = ANY($1::uuid[]) OR site_moderation.post_comment_id = ANY($2::uuid[])`,
            params: [ results.list, postCommentResults.list ]
        })

        // ==== GroupModeration ====
        const groupModerationResults = await this.groupModerationDAO.selectGroupModerations({
            where: `group_moderation.post_id = ANY($1::uuid[]) OR group_moderation.post_comment_id = ANY($2::uuid[])`,
            params: [ results.list, postCommentResults.list ]
        })

        const relations = {
            files: fileDictionary,
            groups: groupResults.dictionary,
            groupMembers: groupMemberResults.dictionary,
            groupModerations: groupModerationResults.dictionary,
            linkPreviews: linkPreviewResults.dictionary,
            posts: sharedPostResults.dictionary,
            postComments: postCommentResults.dictionary,
            postReactions: postReactionResults.dictionary,
            postSubscriptions: postSubscriptionResults.dictionary,
            siteModerations: siteModerationResults.dictionary,
            users: userResults.dictionary
        }

        // ==== CommentReactions ====
        // Only for the comments we're sending, and leaving out reactions from
        // users who are blocked by, or have blocked, the current user.
        if ( this.core.features.has('feat-268-comment-reactions') ) {
            const commentReactionResults = await this.commentReactionDAO.selectCommentReactions({
                where: `comment_reactions.comment_id = ANY($1::uuid[]) AND comment_reactions.user_id != ALL($2::uuid[])`,
                params: [ postCommentResults.list, blockIds ]
            })
            relations.commentReactions = commentReactionResults.dictionary
        }

        if ( this.core.features.has('issue-165-subgroups') ) {
            // ==== Parent Groups ====
            const parentGroupIds = []
            for(const [id, group] of Object.entries(groupResults.dictionary)) {
                if ( group.parentId !== null && group.parentId !== undefined ) {
                    parentGroupIds.push(group.parentId)
                }
            }

            const parentGroupResults = await this.groupDAO.selectGroups({
                where: `groups.id = ANY($1::uuid[])`,
                params: [ parentGroupIds]
            })

            const parentMemberResults = await this.groupMemberDAO.selectGroupMembers({
                where: `group_members.group_id = ANY($1::uuid[]) AND group_members.user_id = $2`,
                params: [ parentGroupIds, currentUser.id ]
            })

            relations.groups = { ...relations.groups, ...parentGroupResults.dictionary }
            relations.groupMembers = { ...relations.groupMembers, ...parentMemberResults.dictionary }
        }

        return relations
    }

    async createQuery(request) {
        const query = {
            where: '',
            params: [],
            page: 1,
            order: 'posts.created_date DESC'
        }

        const currentUser = request.session.user

        // ====================================================================
        //  Post Visibility and Permissions
        //  ===================================================================
        const friendResults = await this.core.database.query(`
            SELECT
                user_id, friend_id
            FROM user_relationships
                WHERE (user_id = $1 OR friend_id = $1) AND status = 'confirmed'
        `, [currentUser.id])

        const friendIds = friendResults.rows.map((r) => r.user_id == currentUser.id ? r.friend_id : r.user_id)
        friendIds.push(currentUser.id)

        const blockResults = await this.core.database.query(`
            SELECT user_id, friend_id
                FROM user_relationships
                    WHERE (user_id = $1 OR friend_id = $1) AND status = 'blocked'
        `, [currentUser.id])

        const blockIds = blockResults.rows.map((r) => r.user_id == currentUser.id ? r.friend_id : r.user_id)

        const canModerateSite = await this.permissionService.can(currentUser, 'moderate', 'Site')
        // Moderators can view anything, everyone else is restricted.
        if ( ! canModerateSite ) {
            query.params.push(friendIds)
            const friendParam = query.params.length

            query.params.push(blockIds)
            const blockParam = query.params.length

            // Posts in groups
            // Open: As long as you aren't banned, you can see posts.
            // Private: Must be a group member.
            // Hidden: Must be a group member.
            // Private-open: Must be parent group member and not banned or a group member.
            // Hidden-open: Must be a parent group member and not banned or a group member.
            // Hidden-private: Must be a group member.
            //
            // Parent group admins can always view posts in child groups.
            //
            // NOTE: IS DISTINCT FROM returns "true" for NULL values.
            const visibleGroupResults = await this.core.database.query(`
                    SELECT groups.id FROM groups
                        LEFT OUTER JOIN group_members ON groups.id = group_members.group_id AND group_members.user_id = $1
                        LEFT OUTER JOIN group_members as parent_members ON groups.parent_id = parent_members.group_id AND parent_members.user_id = $1
                    WHERE
                        (parent_members.status = 'member' AND parent_members.role = 'admin')
                        OR (groups.type = 'open'
                            AND (group_members.status IS DISTINCT FROM 'banned'))
                        OR ( groups.type = 'private'
                            AND ( group_members.status = 'member' ))
                        OR ( groups.type = 'private-open'
                            AND (group_members.status = 'member' OR  (group_members.status IS DISTINCT FROM 'banned' AND parent_members.status = 'member')))
                        OR ( groups.type = 'hidden'
                            AND group_members.status = 'member' )
                        OR ( groups.type = 'hidden-open'
                            AND ( group_members.status = 'member' OR ( group_members.status IS DISTINCT FROM 'banned' AND parent_members.status = 'member' )))
                        OR ( groups.type = 'hidden-private'
                            AND group_members.status = 'member' )
                `, [currentUser.id])

            const visibleGroupIds = visibleGroupResults.rows.map((r) => r.id)

            query.params.push(visibleGroupIds)
            const groupParam = query.params.length

            // Permissions control statements, this determines what is visible.
            const showAnnouncements = 'showAnnouncements' in currentUser.settings ? currentUser.settings.showAnnouncements : true
            const showInfo = 'showInfo' in currentUser.settings ? currentUser.settings.showInfo : true
            query.where += `(
                        (posts.user_id = ANY($${friendParam}::uuid[]) AND posts.type = 'feed')
                        ${ showAnnouncements ? `OR posts.type = 'announcement'` : ''}
                        ${ showInfo ? `OR posts.type = 'info'` : ''}
                        OR (posts.type = 'group' AND posts.group_id = ANY($${groupParam}::uuid[]) AND posts.user_id != ALL($${blockParam}::uuid[]))
                        OR (posts.type = 'feed' AND posts.visibility = 'public' AND posts.user_id != ALL($${blockParam}::uuid[]))
                )`
        }

        // Handle moderated posts.
        const and = query.params.length > 0 ? ' AND ' : ''
        query.params.push(currentUser.id)
        query.where += `${and} (group_moderation.status IS NULL OR (group_moderation.status != 'rejected' AND group_moderation.status != 'pending') OR posts.user_id = $${query.params.length})
            AND (site_moderation.status IS NULL OR site_moderation.status != 'rejected' OR posts.user_id = $${query.params.length})`

        if ( this.core.features.has('feat-408-flag-profiles-and-groups') ) {
            // This won't allow users with rejected profiles or posts in
            // rejected groups to see their own rejected posts.  This is fine
            // for now, because for the time being we're mostly going to delete
            // rejected groups and posts.  But it's worth noting.  In the
            // future, we need to do a complete moderation overhaul.
            let and = query.params.length > 0 ? ' AND ' : ''
            query.params.push('rejected')
            query.where += `${and} NOT EXISTS (
                SELECT 1 FROM site_moderation
                    WHERE site_moderation.status = $${query.params.length} AND (
                        ( site_moderation.group_id IS NOT NULL AND site_moderation.group_id = posts.group_id)
                        OR site_moderation.user_profile_id = posts.user_id
                    )
            )`
        }

        // ====================================================================
        // END Post Visibility and Permissions
        // ====================================================================


        if ('userId' in request.query) {
            const and = query.params.length > 0 ? ' AND ' : ''
            query.params.push(request.query.userId)
            query.where += `${and}posts.user_id = $${query.params.length}`
        }

        // If we're query for a particular group's posts, only grab that group.
        if ('groupId' in request.query) {
            const canViewGroupPost = await this.permissionService.can(currentUser, 'view', 'GroupPost', { groupId: request.query.groupId })
            if ( canViewGroupPost !== true ) {
                throw new ControllerError(404, 'not-found',
                    `User attempting to view posts for a group without permission.`,
                    `Either those posts don't exit or you don't have permission to view them.`)
            }

            const and = query.params.length > 0 ? ' AND ' : ''
            query.params.push(request.query.groupId)
            query.where += `${and}posts.group_id = $${query.params.length}`
        }

        // ...if we have the slug then we have to do a little extra work.
        if ('groupSlug' in request.query) {
            const groupResult = await this.core.database.query(`SELECT id FROM groups WHERE slug = $1`, [request.query.groupSlug])
            if (groupResult.rows.length <= 0) {
                query.page = -1
                return query
            }

            const groupId = groupResult.rows[0].id

            const canViewGroupPost = await this.permissionService.can(currentUser, 'view', 'GroupPost', { groupId: groupId })
            if ( canViewGroupPost !== true ) {
                throw new ControllerError(404, 'not-found',
                    `User attempting to view posts for a group without permission.`,
                    `Either those posts don't exit or you don't have permission to view them.`)
            }

            const and = query.params.length > 0 ? ' AND ' : ''
            query.params.push(groupId)
            query.where += `${and}posts.group_id = $${query.params.length}`
        }

        if ('username' in request.query) {
            const userResult = await this.core.database.query(`SELECT id FROM users WHERE username = $1`, [request.query.username])
            if (userResult.rows.length <= 0) {
                query.page = -1
                return query
            }

            const userId = userResult.rows[0].id

            const and = query.params.length > 0 ? ' AND ' : ''
            query.params.push(userId)
            query.where += `${and}posts.user_id = $${query.params.length}`
        }

        if ( 'type' in request.query ) {
            if ( Array.isArray(request.query.type) ) {
                const and = query.params.length > 0 ? ' AND ' : ''
                query.params.push(request.query.type)
                query.where += `${and}posts.type = ANY($${query.params.length}::post_type[])`
            } else {
                const and = query.params.length > 0 ? ' AND ' : ''
                query.params.push(request.query.type)
                query.where += `${and}posts.type = $${query.params.length}`

            }
        }

        if ('feed' in request.query) {
            if (request.query.feed == 'friends') {
                const and = query.params.length > 0 ? ' AND ' : ''
                query.params.push(friendIds)
                query.where += `${and} (posts.type = 'feed' AND posts.user_id = ANY($${query.params.length}::uuid[]))`
            } else if (request.query.feed == 'everything') {
                const groupMembershipResults = await this.core.database.query(
                    `SELECT groups.id FROM groups LEFT OUTER JOIN group_members ON groups.id = group_members.group_id WHERE group_members.user_id = $1 AND group_members.status = 'member'`,
                    [ currentUser.id ]
                )

                const groupMemberships = groupMembershipResults.rows.map((r) => r.id)

                const and = query.params.length > 0 ? ' AND ' : ''

                const showAnnouncements = 'showAnnouncements' in currentUser.settings ? currentUser.settings.showAnnouncements : true
                const showInfo = 'showInfo' in currentUser.settings ? currentUser.settings.showInfo : true

                query.params.push(friendIds)
                query.params.push(groupMemberships)
                query.where += `${and}
                    (
                        (posts.type = 'feed' and posts.user_id = ANY($${query.params.length-1}::uuid[]))
                            ${ showAnnouncements ? `OR posts.type = 'announcement'` : ''}
                            ${ showInfo ? `OR posts.type = 'info'` : ''}
                            OR (posts.type = 'group' AND posts.group_id = ANY($${query.params.length}::uuid[]))
                    )`
            }
        }

        if ( 'place' in request.query ) {
            if ( request.query.place === 'global' ) {
                const and = query.params.length > 0 ? ' AND ' : ''
                query.where += `${and} posts.visibility = 'public'`
            }
        }

        if ( 'since' in request.query ) {
            const since = request.query.since
            if ( since === 'day' ) {
                const and = query.params.length > 0 ? ' AND ' : ''
                query.where += `${and} posts.created_date > current_timestamp - interval '1 day'`
            } else if ( since === 'week' ) {
                const and = query.params.length > 0 ? ' AND ' : ''
                query.where += `${and} posts.created_date > current_timestamp - interval '7 days'`
            } else if ( since === 'month' ) {
                const and = query.params.length > 0 ? ' AND ' : ''
                query.where += `${and} posts.created_date > current_timestamp - interval '30 days'`
            }
        }

        if ('sort' in request.query) {
            const sort = request.query.sort
            if (sort === 'newest') {
                query.order = 'posts.created_date DESC'
            } else if ( sort === 'active' ) {
                query.order = 'posts.activity DESC, posts.updated_date DESC, posts.created_date DESC'
            } else if ( sort === 'recent' ) {
                query.order = 'posts.updated_date DESC, posts.created_date DESC'
            }
        }


        if ('page' in request.query) {
            query.page = request.query.page
        }

        return query
    }

    /**
     * GET /posts: send a page of the posts the user can see, filtered by the
     * request's query parameters (see createQuery()).
     *
     * @param {Object} request
     * @param {Object} response
     *
     * @returns {Promise<void>}
     */
    async getPosts(request, response) {
        const currentUser = request.session.user
        if ( ! currentUser ) {
            throw new ControllerError(401, 'not-authenticated',
                `User must be authenticated to retrieve posts.`,
                `You must be authenticated to retrieve posts.`)
        }

        const canQueryPosts = await this.permissionService.can(currentUser, PermissionService.ACTIONS.QUERY, 'Post')
        if ( canQueryPosts !== true ) {
            throw new ControllerError(403, 'not-authorized',
                `User attempting to query posts without authorization.`,
                `You are not authorized to query for posts.`)
        }

        const query = await this.createQuery(request)

        // Empty result.
        if (query.page === -1) {
            response.status(200).json({
                dictionary: {},
                list: [],
                meta: {
                    count: 0,
                    page: 1,
                    pageSize: 1,
                    numberOfPages: 1
                },
                relations: {}
            })
            return
        }

        query.hideReactionsFrom = await this.permissionService.getHiddenUserIdsForUser(currentUser)
        const results = await this.postDAO.selectPosts(query)

        results.meta = await this.postDAO.getPostPageMeta(query)

        results.relations = await this.getRelations(currentUser, results)

        response.status(200).json(results)
    }

    async postPosts(request, response) {
        const currentUser = request.session.user
        if ( ! currentUser ) {
            throw new ControllerError(401, 'not-authenticated',
                `User must be authenticated to create a post.`,
                `You must must be authenticated to create a post.`)
        }

        const post = cleaning.Post.clean(request.body)

        const canCreatePost = await this.permissionService.can(currentUser, 'create', 'Post', { post: post })
        if ( canCreatePost !== true ) {
            throw new ControllerError(403, 'not-authorized',
                `User not authorized to create a post.`,
                `You are not authorized to create that post.`)
        }

        const validationErrors = await this.validationService.validatePost(currentUser, post)
        if ( validationErrors.length > 0 ) {
            const errorString = validationErrors.reduce((string, error) => `${string}\n${error.message}`, '')
            const logString = validationErrors.reduce((string, error) => `${string}\n${error.log}`, '')
            throw new ControllerError(400, 'invalid',
                `User submitted an invalid post: ${logString}`,
                errorString)
        }

        await this.postDAO.insertPosts(post)

        let results = await this.postDAO.selectPosts({
            where: `posts.id = $1`,
            params: [post.id]
        })

        let entity = results.dictionary[post.id]
        if ( ! entity ) {
            throw new ControllerError(500, 'server-error',
                `Post(${post.id}) missing after creation.`,
                `Post(${post.id}) missing after being created.  Please report as a bug.`)
        }

        if ( entity.groupId ) {
            const group = await this.groupDAO.getGroupById(entity.groupId)


            // Insert the pending moderation if the group is set to require
            // post approval.
            if ( group.postPermissions === 'approval' ) {
                const moderation = {
                    userId: currentUser.id,
                    groupId: entity.groupId,
                    status: 'pending',
                    postId: entity.id
                }

                await this.groupModerationDAO.insertGroupModerations(moderation)
                await this.groupModerationEventDAO.createEventFromGroupModeration(moderation.id)

                const moderationEntityResults = await this.groupModerationDAO.selectGroupModerations({
                    where: `group_moderation.id = $1`,
                    params: [ moderation.id ]
                })
                const moderationEntity = moderationEntityResults.dictionary[moderationEntityResults.list[0]]

                await this.notificationService.sendNotifications(
                    currentUser,
                    'GroupModeration:create',
                    {
                        moderation: moderationEntity
                    }
                )

                const postPatch = {
                    id: entity.id,
                    groupModerationId: moderation.id
                }
                await this.postDAO.updatePost(postPatch)

                // Update the results and the entity with the groupModeration
                // change.
                results = await this.postDAO.selectPosts({
                    where: `posts.id = $1`,
                    params: [post.id]
                })
                entity = results.dictionary[post.id]
            }
            // Otherwise, update the tracking stats.  We'll update this on
            // approval in the GroupModerationController for groups that
            // require approval.
            else {

                if ( this.core.features.has('feat-484-find-active-groups') ) {
                    // Update the group's tracking stats.
                    await this.core.database.query(`UPDATE groups SET total_posts = total_posts+1, most_recent_post_date = now() WHERE id = $1`, [ entity.groupId ])
                }

            }
        }

        // Notify any mentioned users
        await this.notificationService.sendNotifications(
            currentUser,
            'Post:create',
            {
                post: entity
            }
        )

        const postVersion = {
            postId: entity.id,
            fileId: entity.fileId,
            content: entity.content
        }
        await this.postDAO.insertPostVersions(postVersion)

        // Subscribe the author to their post, unless they are posting in a
        // group they have unsubscribed from.
        let shouldSubscribe = true
        if ( entity.type === 'group' && entity.groupId !== null && entity.groupId !== undefined ) {
            const subscription = await this.groupSubscriptionDAO.getGroupSubscriptionByGroupAndUser(post.groupId, currentUser.id)
            if ( subscription?.status === 'unsubscribed' ) {
                shouldSubscribe = false
            }
        }

        if ( shouldSubscribe === true ) {
            await this.postSubscriptionDAO.insertPostSubscriptions({
                postId: entity.id,
                userId: currentUser.id
            })
        }

        const relations = await this.getRelations(currentUser, results)

        response.status(201).json({
            entity: results.dictionary[results.list[0]],
            relations: relations
        })
    }

    /**
     * GET /post/:id: send a post, if the user can view it.
     *
     * @param {Object} request
     * @param {Object} response
     *
     * @returns {Promise<void>}
     */
    async getPost(request, response) {
        const currentUser = request.session.user

        if (!currentUser) {
            throw new ControllerError(401, 'not-authenticated',
                `User must be authenticated to retrieve posts.`,
                `You must be authenticated to retrieve posts.`)
        }

        const postId = request.params.id

        const hiddenUserIds = await this.permissionService.getHiddenUserIdsForUser(currentUser)
        const postResults = await this.postDAO.selectPosts({
            where: `posts.id = $1`,
            params: [postId],
            hideReactionsFrom: hiddenUserIds
        })

        const post = postResults.dictionary[postId]
        if (!post) {
            throw new ControllerError(404, 'not-found',
                `User(${currentUser.id}) attempting to access Post(${postId}) that doesn't exist.`,
                `That post either doesn't exist or you don't have permission to access it.`)
        }

        const canModerateSite = await this.permissionService.can(currentUser, 'moderate', 'Site')
        // Users can always view their own posts, even when they've been
        // removed by moderators.  Moderators can always view moderated posts.
        if ( post.userId !== currentUser.id && canModerateSite !== true ) {
            const results = await this.core.database.query(`
                SELECT id, status FROM site_moderation WHERE
                    site_moderation.status = 'rejected'
                    AND (
                        (site_moderation.post_id = $1 AND site_moderation.post_comment_id IS NULL)
                        OR site_moderation.user_profile_id = $2
                        OR ( site_moderation.group_id IS NOT NULL AND site_moderation.group_id = $3)
                    )
            `, [ post.id, post.userId, post.groupId ])

            if ( results.rows.length > 0 ) {
                for(const row of results.rows ) {
                    if ( row.status === 'rejected' ) {
                        throw new ControllerError(403, 'not-authorized',
                            `User(${currentUser.id}) attempting to access rejected Post(${post.id}).`,
                            `That post has been removed by site moderators.`)
                    }
                }
            }
        }

        const canViewPost = await this.permissionService.can(currentUser, 'view', 'Post', { post: post })
        if (canViewPost !== true ) {
            throw new ControllerError(404, 'not-found',
                `User(${currentUser.id}) attempting to access Post(${postId}) without permission.`,
                `That post either doesn't exist or you don't have permission to access it.`)
        }

        const relations = await this.getRelations(currentUser, postResults)

        response.status(200).json({
            entity: post,
            relations: relations
        })
    }

    /**
     * PATCH /post/:id
     *
     * Edit a post. Any edit clears moderators' approval of the post, so it can
     * be flagged again. In a group that approves posts before they show, the
     * edited post stays up. A flag or a post that's waiting for moderators, or
     * a removal, stays as it is.
     *
     * @param {Object} request The Express request: the post's id and the
     * fields to change are in its body.
     * @param {Object} response The Express response.
     *
     * @returns {Promise<void>}
     */
    async patchPost(request, response) {
        const currentUser = request.session.user

        if (!currentUser) {
            throw new ControllerError(401, 'not-authenticated',
                `User must be authenticated to edit a post.`,
                `You must must be authenticated to edit a post.`)
        }

        const postId = cleaning.Post.cleanId(request.params.id)
        const post = cleaning.Post.clean(request.body)

        const existing = await this.postDAO.getPostById(postId)
        if ( ! existing ) {
            throw new ControllerError(404, 'not-found',
                `User(${currentUser.id}) attempting to update a Post(${postId}) that doesn't exist.`,
                `You can't update a post that doesn't exist.`)
        }

        const canViewPost = await this.permissionService.can(currentUser, 'view', 'Post', { post: existing })
        if ( canViewPost !== true ) {
            throw new ControllerError(404, 'not-found',
                `User attempting to access Post(${postId}) without permission.`,
                `That post either doesn't exist or you don't have permission to access it.`)
        }

        const canUpdatePost = await this.permissionService.can(currentUser, 'update', 'Post', { post: existing })
        if ( canUpdatePost !== true ) {
            throw new ControllerError(403, 'not-authorized',
                `User(${currentUser.id}) attempting to update a Post(${postId}) without permission.`,
                `You are not authorized to update that post.`)
        }

        const validationErrors = await this.validationService.validatePost(currentUser, post, existing)
        if ( validationErrors.length > 0 ) {
            const errorString = validationErrors.reduce((string, error) => `${string}\n${error.message}`, '')
            const logString = validationErrors.reduce((string, error) => `${string}\n${error.log}`, '')
            throw new ControllerError(400, 'invalid',
                `User submitted an invalid post: ${logString}`,
                errorString)
        }

        // Moderators approved the post as it was, not as it's about to be.
        // Clear their approval before the edit, so that if either fails we're
        // never left with an edited post that's still approved.
        await this.siteModerationDAO.deleteApprovedSiteModerationByPostId(existing.id)
        await this.groupModerationDAO.deleteApprovedGroupModerationByPostId(existing.id)

        await this.postDAO.updatePost(post)

        // Now we need to clean up the actual file objects.  They are only used
        // on this post (files are not reused across locations) so we need to
        // delete them.
        //
        // We only want to do this when the caller passed a files array with
        // the post patch.  If the files array is missing, don't make any
        // changes to it.
        if ( 'files' in post && Array.isArray(post.files) ) {
            for (const fileId of existing.files ) {
                if ( ! post.files.includes(fileId) ) {
                    // The `await` here is intentionally left off because this
                    // can take a while, since it's making multiple calls to
                    // S3.  We don't actually need to wait for those calls to
                    // finish and this could potentially be moved into a worker
                    // in the future.
                    //
                    // In the mean time, we're going to just let it run async.
                    this.fileService.deleteFileById(fileId)
                }
            }
        }

        const hiddenUserIds = await this.permissionService.getHiddenUserIdsForUser(currentUser)
        const results = await this.postDAO.selectPosts({
            where: `posts.id = $1`,
            params: [post.id],
            hideReactionsFrom: hiddenUserIds
        })

        const entity = results.dictionary[post.id]

        const postVersion = {
            postId: entity.id,
            fileId: entity.fileId,
            content: entity.content
        }
        await this.postDAO.insertPostVersions(postVersion)

        const relations = await this.getRelations(currentUser, results)

        response.status(201).json({
            entity: results.dictionary[results.list[0]],
            relations: relations
        })
    }

    async deletePost(request, response) {
        const currentUser = request.session.user
        const postId = request.params.id

        if ( ! currentUser ) {
            throw new ControllerError(401, 'not-authenticated',
                `User must be authenticated to edit a post.`,
                `You must must be authenticated to edit a post.`)
        }

        const existing = await this.postDAO.getPostById(postId)
        if ( ! existing ) {
            throw new ControllerError(404, 'not-found',
                `User attempting to access Post(${postId}) that doesn't exist.`,
                `That post either doesn't exist or you don't have permission to access it.`)
        }

        const canViewPost = await this.permissionService.can(currentUser, 'view', 'Post', { post: existing })
        if ( canViewPost !== true ) {
            throw new ControllerError(404, 'not-found',
                `User attempting to access Post(${postId}) without permission.`,
                `That post either doesn't exist or you don't have permission to access it.`)
        }

        const canDeletePost = await this.permissionService.can(currentUser, 'delete', 'Post', { post: existing })
        if ( canDeletePost !== true ) {
            throw new ControllerError(403, 'not-authorized',
                `User(${currentUser.id}) attempting to delete Post(${postId}) of User(${existing.userId}).`,
                `You are not authorized to delete that post.`)
        }

        await this.postDAO.deletePost(existing)


        if ( this.core.features.has('feat-484-find-active-groups') ) {
            // If this was a post in a group, decrement the group post count.
            if ( existing.groupId ) {
                await this.core.database.query(`
                    UPDATE groups SET
                        total_posts =  ( SELECT count(*) FROM posts LEFT OUTER JOIN group_moderation ON group_moderation.group_id = posts.group_id AND group_moderation.post_id = posts.id AND group_moderation.post_comment_id IS NULL WHERE posts.group_id = $1 AND (group_moderation.status IS NULL OR group_moderation.status = 'approved') ),
                        most_recent_post_date = ( SELECT MAX(posts.created_date) FROM posts LEFT OUTER JOIN group_moderation ON group_moderation.group_id = posts.group_id AND group_moderation.post_id = posts.id AND group_moderation.post_comment_id IS NULL WHERE posts.group_id = $1 AND (group_moderation.status IS NULL OR group_moderation.status = 'approved') )
                    WHERE id = $1
                `, [ existing.groupId ])
            }
        }

        response.status(201).json({})
    }
}
