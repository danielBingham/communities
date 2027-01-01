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
 *      UserController
 *
 * Restful routes for manipulating users.
 *
 ******************************************************************************/
const {
    AuthenticationService,
    ContributionService,
    EmailService,
    FileService,
    NotificationService,
    MultifactorAuthenticationService,
    MutualsService,
    PermissionService,
    SessionService,
    TokenService,
    UserService,
    ValidationService,

    UserDAO,
    UserRelationshipDAO,
    GroupDAO,
    GroupMemberDAO,
    TokenDAO,
    FileDAO,
    PostDAO,
    SiteModerationDAO,

    DAOError,
    ServiceError
} = require('@communities/backend')

const shared = require('@communities/shared')

const BaseController = require('./BaseController')
const ControllerError = require('../errors/ControllerError')

// The fields of a User that make up their profile, and so what site moderators
// approve when they approve one. `location` can't be set yet.
const PROFILE_FIELDS = [ 'fileId', 'name', 'username', 'about', 'location' ]

module.exports = class UserController extends BaseController{

    constructor(core) {
        super(core)

        this.database = core.database
        this.logger = core.logger
        this.config = core.config

        this.auth = new AuthenticationService(core)
        this.contributionService = new ContributionService(core)
        this.emailService = new EmailService(core)
        this.fileService = new FileService(core)
        this.notificationService = new NotificationService(core)
        this.multifactorAuthenticationService = new MultifactorAuthenticationService(core)
        this.mutualsService = new MutualsService(core)
        this.permissionService = new PermissionService(core)
        this.sessionService = new SessionService(core)
        this.tokenService = new TokenService(core)
        this.userService = new UserService(core)
        this.validationService = new ValidationService(core)

        this.userDAO = new UserDAO(core)
        this.userRelationshipsDAO = new UserRelationshipDAO(core)
        this.groupDAO = new GroupDAO(core)
        this.groupMemberDAO = new GroupMemberDAO(core)
        this.tokenDAO = new TokenDAO(core)
        this.fileDAO = new FileDAO(core)
        this.postDAO = new PostDAO(core)
        this.siteModerationDAO = new SiteModerationDAO(core)
    }

    async getRelations(currentUser, results, requestedRelations) {

        // Profile pictures
        const fileIds = []
        for(const userId of results.list) {
            const user = results.dictionary[userId]
            fileIds.push(user.fileId)
        }
        const fileResults = await this.fileDAO.selectFiles({
            where: `files.id = ANY($1::uuid[])`,
            params: [ fileIds ]
        })

        // Relationships
        let userRelationshipDictionary = {}
        if ( currentUser ) {
            const userRelationshipResults = await this.userRelationshipsDAO.selectUserRelationships({
                where: `(user_id = $1 AND friend_id = ANY($2::uuid[])) OR (user_id = ANY($2::uuid[]) AND friend_id = $1 AND status != 'blocked')`,
                params: [ currentUser.id, results.list]
            })

            userRelationshipDictionary = userRelationshipResults.dictionary
        }

        let mutualsDictionary = {}
        if ( this.core.features.has('feat-491-mutual-friends' ) ) {
            if ( currentUser ) {
                mutualsDictionary = await this.mutualsService.getMutualsForCurrentUserAndList(currentUser, results.list)
            }
        }

        return {
            files: fileResults.dictionary,
            mutuals: mutualsDictionary,
            userRelationships: userRelationshipDictionary
        }
    }

    /**
     * Parse a query string from the `GET /users` endpoint for use with both
     * `UsersDAO::selectUsers()` and `UsersDAO::countUsers()`.
     *
     * @param {Object} query    The query string (from `request.query`) that we
     * wish to parse.
     * @param {string} query.name   (Optional) A string to compare to user's names for
     * matches.  Compared using trigram matching.
     * @param {int} quer.page    (Optional) A page number indicating which page of
     * results we want.
     * @param {string} query.sort (Optional) A sort parameter describing how we want
     * to sort users: 'newest' (the default), 'oldest', 'relevance', or, for the
     * admin list, 'active'.
     * @param {Object} options  A dictionary of options that adjust how we
     * parse it.
     * @param {boolean} options.ignorePage  Skip the page parameter.  It will
     * still be in the result object and will default to `1`.
     *
     * @return {Object} A result object with the results in a form
     * understandable to `selectUsers()` and `countUsers()`.  Of the following
     * format:
     * ```
     * {
     *  where: 'WHERE ...', // An SQL where statement.
     *  params: [], // An array of paramters matching the $1,$2, parameterization of `where`
     *  page: 1, // A page parameter, to select which page of results we want.
     *  order: '', // An SQL order statement.
     *  emptyResult: false // When `true` we can skip the selectUsers() call,
     *  // because we know we have no results to return.
     * }
     * ```
     */
    async parseQuery(currentUser, query, options) {
        options = options || {
            ignorePage: false
        }

        const result = {
            where: ``,
            params: [],
            page: 1,
            order: '',
            fields: [],
            emptyResult: false,
            requestedRelations: query?.relations ? query.relations : []
        }

        if ( ! query) {
            return result
        }

        let canModerateSite = false
        if ( currentUser ) {
            canModerateSite = await this.permissionService.can(currentUser, 'moderate', 'Site')
        }
        // ====================================================================
        // Permissions
        // ====================================================================
        // For anyone except Site Moderators, don't allow them to see users
        // who've blocked them. You can't block Site Moderators, however, since
        // they need to moderate the site.
        if ( currentUser && canModerateSite !== true) {
            const blockResults = await this.core.database.query(`
                SELECT user_id
                    FROM user_relationships
                        WHERE friend_id = $1 AND status = 'blocked'
            `, [currentUser.id])
            const blockIds = blockResults.rows.map((r) => r.user_id )

            // You can't see users who have blocked you.
            result.params.push(blockIds)
            result.where += `users.id != ALL($${result.params.length}::uuid[])`
        }

        if ( canModerateSite !== true) {
            const and = result.params.length > 0 ? ' AND ' : ''
            result.params.push('rejected')
            result.where += `${and} users.site_moderation_id NOT IN ( SELECT site_moderation.id FROM site_moderation WHERE site_moderation.user_profile_id = users.id AND site_moderation.status = $${result.params.length} )`
        }

        // Admin list vs friend list functionality.
        //
        // TECHDEBT This is wonky and breaks the permission model.  We really
        // need a better way to handle this.
        if ( 'admin' in query && query.admin === 'true') {
            // Admin can query status of all users.
            if ( currentUser.siteRole === 'admin' || currentUser.siteRole === 'superadmin' ) {
                result.fields = 'all'
            } else {
                throw new ControllerError(403, 'not-authorized',
                    `User(${currentUser.id}) not authorized to admin.`,
                    `You are not authorized to admin this platform.`)
            }
        } else {
            // Other user queries should only include confirmed users.  Queries
            // for invited users go through `UserRelationshipController` and
            // pull the user as a relation.
            const and = result.params.length > 0 ? ' AND ' : ''
            result.params.push( 'confirmed')
            result.where += `${and} users.status = $${result.params.length}`
        }

        // ====================================================================
        // END Permissions
        // ====================================================================

        if ( 'name' in query && query.name.length > 0) {
            const and = result.params.length > 0 ? ' AND ' : ''
            result.params.push(`%${query.name}%`)
            const likeParam = result.params.length
            result.params.push(query.name)
            const similarityParam = result.params.length
            result.where += `${and} ( users.name ILIKE $${likeParam} OR SIMILARITY(users.name, $${similarityParam}) > 0.1)`
            result.order = `SIMILARITY(users.name, $${result.params.length}) desc`
        }

        if ( 'username' in query && query.username.length > 0 ) {
            const and = result.params.length > 0 ? ' AND ' : ''
            result.params.push(query.username)
            result.where += `${and} users.username = $${result.params.length}`
        }

        if ( canModerateSite === true && 'email' in query && query.email.length > 0 ) {
            const and = result.params.length > 0 ? ' AND ' : ''
            result.params.push(`%${query.email}%`)
            result.where += `${and} users.email LIKE $${result.params.length}`
        }

        if ( 'mention' in query && query.mention.length > 0 ) {
            const and = result.params.length > 0 ? ' AND ' : ''
            result.params.push(`%${query.mention}%`)
            const likeParam = result.params.length
            result.params.push(query.mention)
            const similarityParam = result.params.length
            result.where += `${and} ( users.name ILIKE $${likeParam} OR SIMILARITY(users.name, $${similarityParam}) > 0.1)`
            result.order = `SIMILARITY(users.name, $${result.params.length}) desc`

            // If they are commenting on a post in a group, limit the search to
            // their friends, people who've interacted with the post, and group
            // members.
            if ( 'postId' in query && 'groupId' in query) {
                const post = await this.postDAO.getPostById(query.postId)
                if ( post === null || post === undefined ) {
                    this.core.logger.warn(`Post(${query.postId}) in Group(${query.groupId}) not found when attempting to query mentions.`)
                    return { emptyResult: true }
                }

                const group = await this.groupDAO.getGroupById(query.groupId)
                if ( group === null || group === undefined ) {
                    this.core.logger.warn(`Group(${query.groupId}) not found when attempting to query mentions for Post(${query.postId}).`)
                    return { emptyResult: true }
                }

                if ( post.groupId !== group.id ) {
                    this.core.logger.warn(`Post(${query.postId}) does not belong to Group(${query.groupId}).`)
                    return { emptyResult: true }
                }

                const canViewPost = await this.permissionService.can(currentUser, 'view', 'Post', { post: post, group: group })
                if ( canViewPost !== true ) {
                    this.core.logger.warn(`User attempting to mention in comment on Post(${query.postId}) that they don't have permission to view.`)
                    return { emptyResult: true }
                }

                const canQueryGroupMembers = await this.permissionService.can(currentUser, 'query', 'GroupMember', { group: group })
                if ( canQueryGroupMembers !== true ) {
                    this.core.logger.warn(`User attempting to mention in comment on Post(${query.postId}) in Group(${query.groupId}) that they don't have permission to view.`)
                    return { emptyResult: true }
                }

                const postResults = await this.core.database.query(`
                    SELECT user_id FROM post_comments WHERE post_id = $1
                `, [ query.postId ])
                let postUserIds = postResults.rows.map((row) => row.user_id)
                postUserIds.push(post.userId)

                const groupMembers = await this.groupMemberDAO.getGroupMembers(query.groupId)
                const memberUserIds = groupMembers.map((member) => member.userId)

                let userIds = [ ...postUserIds, ...memberUserIds ]

                // For 'open' type groups, we may be able to mention some or all of our friends.
                //
                // NOTE: If you update this logic, update the logic in the Group post branch below.
                if ( group.type === 'open' || group.type === 'private-open' || group.type === 'hidden-open' ) {
                    const relationships = await this.userRelationshipsDAO.getUserRelationshipsForUserWithStatus(currentUser.id, 'confirmed')
                    const friendIds = relationships.map((r) => r.userId == currentUser.id ? r.relationId : r.userId)

                    // For open Groups, you can mention your friends.
                    if ( group.type === 'open' ) {
                        userIds.push(...friendIds)
                    }

                    // For private-open and hidden-open groups, you can only
                    // mention your friends if they are also members of the group
                    // or the parent group.
                    else if ( group.type === 'private-open' || group.type === 'hidden-open' ) {
                        const results = await this.core.database.query(`
                            SELECT user_id FROM group_members
                                WHERE (group_members.group_id = $1 OR group_members.group_id = $2) AND group_members.user_id = ANY($3::uuid[])
                        `, [ group.id, group.parentId, friendIds ])

                        // This may include duplicate ids with the member query
                        // above, but that's okay because the SQL statement
                        // below handles it.
                        const friendsInGroupOrParentGroup = results.rows.map((r) => r.user_id)
                        userIds.push(...friendsInGroupOrParentGroup)
                    }
                }


                // This is still necessary because blocked users could be found
                // in the post results and the group results.
                const blockResults = await this.core.database.query(`
                    SELECT user_id, friend_id
                        FROM user_relationships
                            WHERE (user_id = $1 OR friend_id = $1) AND status = 'blocked'
                `, [currentUser.id])

                const blockIds = blockResults.rows.map((r) => r.user_id == currentUser.id ? r.friend_id : r.user_id)

                // TECHDEBT O(n^2) :: It would be better to do this filtering
                // in each of the three SQL queries we're running here, but
                // that's a problem for future us.  It's going to be a while
                // before anyone has enough friends and blocks that this is
                // actually a problem.
                userIds = userIds.filter((id) => ! blockIds.includes(id))

                const and = result.params.length > 0 ? ' AND ' : ''
                result.params.push(userIds)
                result.where += `${and} users.id = ANY($${result.params.length}::uuid[])`
            }

            // If they are commenting in a post, limit the search to their
            // friends and people who've interacted with the post.
            else if ( 'postId' in query ) {
                const post = await this.postDAO.getPostById(query.postId)
                const canViewPost = await this.permissionService.can(currentUser, 'view', 'Post', { post: post })
                if ( canViewPost !== true ) {
                    this.core.logger.warn(`User attempting to mention in comment on Post(${query.postId}) that they don't have permission to view.`)
                    return { emptyResult: true }
                }

                const postResults = await this.core.database.query(`
                    SELECT user_id FROM post_comments WHERE post_id = $1
                `, [ query.postId ])
                let postUserIds = postResults.rows.map((row) => row.user_id)
                postUserIds.push(post.userId)

                // Only offer the friends who can view the post, so nobody is
                // mentioned in a comment on a post they can't open.
                const relationships = await this.userRelationshipsDAO.getUserRelationshipsForUserWithStatus(currentUser.id, 'confirmed')
                const friendIds = relationships.map((r) => r.userId == currentUser.id ? r.relationId : r.userId)
                const friendsWhoCanViewIds = await this.getUsersWhoCanViewFeedPost(friendIds, post)

                let userIds = [ ...postUserIds, ...friendsWhoCanViewIds ]

                // This is still necessary because blocked users could be found
                // in the post results.
                const blockResults = await this.core.database.query(`
                    SELECT user_id, friend_id
                        FROM user_relationships
                            WHERE (user_id = $1 OR friend_id = $1) AND status = 'blocked'
                `, [currentUser.id])

                const blockIds = blockResults.rows.map((r) => r.user_id == currentUser.id ? r.friend_id : r.user_id)

                // TECHDEBT O(n^2) :: It would be better to do this filtering
                // in each of the three SQL queries we're running here, but
                // that's a problem for future us.  It's going to be a while
                // before anyone has enough friends and blocks that this is
                // actually a problem.
                userIds = userIds.filter((id) => ! blockIds.includes(id))

                const and = result.params.length > 0 ? ' AND ' : ''
                result.params.push(userIds)
                result.where += `${and} users.id = ANY($${result.params.length}::uuid[])`
            }

            // If they are posting in a group, limit the search to group
            // members and their friends.
            else if ( 'groupId' in query ) {
                const group = await this.groupDAO.getGroupById(query.groupId)
                if ( group === null || group === undefined ) {
                    this.core.logger.warn(`Group(${query.groupId}) not found when attempting to query mentions.`)
                    return { emptyResult: true }
                }

                const canQueryGroupMembers = await this.permissionService.can(currentUser, 'query', 'GroupMember', { group: group })
                if ( canQueryGroupMembers !== true ) {
                    this.core.logger.warn(`User attempting to query GroupMembers for Group(${query.groupId}) without permission.`)
                    return { emptyResult: true }
                }

                const groupMembers = await this.groupMemberDAO.getGroupMembers(query.groupId)
                let memberUserIds = groupMembers.map((member) => member.userId)

                let userIds = [ ...memberUserIds ]

                // For 'open' type groups, we may be able to mention some or all of our friends.
                //
                // NOTE: If you update this logic, update the logic in the
                // group comment branch above.
                if ( group.type === 'open' || group.type === 'private-open' || group.type === 'hidden-open' ) {
                    const relationships = await this.userRelationshipsDAO.getUserRelationshipsForUserWithStatus(currentUser.id, 'confirmed')
                    const friendIds = relationships.map((r) => r.userId == currentUser.id ? r.relationId : r.userId)

                    // For open Groups, you can mention your friends.
                    if ( group.type === 'open' ) {
                        userIds.push(...friendIds)
                    }

                    // For private-open and hidden-open groups, you can only
                    // mention your friends if they are also members of the group
                    // or the parent group.
                    else if ( group.type === 'private-open' || group.type === 'hidden-open' ) {
                        const results = await this.core.database.query(`
                            SELECT user_id FROM group_members
                                WHERE (group_members.group_id = $1 OR group_members.group_id = $2) AND group_members.user_id = ANY($3::uuid[])
                        `, [ group.id, group.parentId, friendIds ])

                        // This may include duplicate ids with the member query
                        // above, but that's okay because the SQL statement
                        // below handles it.
                        const friendsInGroupOrParentGroup = results.rows.map((r) => r.user_id)
                        userIds.push(...friendsInGroupOrParentGroup)
                    }
                }

                // This is still necessary because blocked users could be found
                // in the group results.
                const blockResults = await this.core.database.query(`
                    SELECT user_id, friend_id
                        FROM user_relationships
                            WHERE (user_id = $1 OR friend_id = $1) AND status = 'blocked'
                `, [currentUser.id])

                const blockIds = blockResults.rows.map((r) => r.user_id == currentUser.id ? r.friend_id : r.user_id)

                // TECHDEBT O(n^2) :: It would be better to do this filtering
                // in each of the three SQL queries we're running here, but
                // that's a problem for future us.  It's going to be a while
                // before anyone has enough friends and blocks that this is
                // actually a problem.
                userIds = userIds.filter((id) => ! blockIds.includes(id))

                const and = result.params.length > 0 ? ' AND ' : ''
                result.params.push(userIds)
                result.where += `${and} users.id = ANY($${result.params.length}::uuid[])`
            }

            // Limit the search to their friends.
            else {
                let relationships = await this.userRelationshipsDAO.getUserRelationshipsForUserWithStatus(currentUser.id, 'confirmed')
                const friendIds = relationships.map((r) => r.userId == currentUser.id ? r.relationId : r.userId)

                const and = result.params.length > 0 ? ' AND ' : ''
                result.params.push(friendIds)
                result.where += `${and} users.id = ANY($${result.params.length}::uuid[])`
            }
        }

        if ( 'ids' in query && query.ids.length > 0 ) {
            const and = result.params.length > 0 ? ' AND ' : ''
            result.params.push(query.ids)
            result.where += `${and} users.id = ANY($${result.params.length}::uuid[])`
        }

        if ( 'isFriend' in query && query.isFriend ) {
            const and = result.params.length > 0 ? ' AND ' : ''
            const relationships = await this.userRelationshipsDAO.getUserRelationshipsForUser(currentUser.id)
            const friendIds = relationships.map((r) => r.userId == currentUser.id ? r.relationId : r.userId)

            result.params.push(friendIds)
            result.where += `${and} users.id = ANY($${result.params.length}::uuid[])`
        }

        if ( 'isGroupMember' in query ) {
            const groupId = query.isGroupMember

            const canQueryGroupMembers = await this.permissionService.can(currentUser, 'query', 'GroupMember', { groupId: groupId })
            if ( canQueryGroupMembers !== true ) {
                this.core.logger.warn(`User attempting to query GroupMembers for Group(${groupId}) without permission.`)
                return { emptyResult: true }
            }


            const members = await this.groupMemberDAO.getGroupMembers(groupId)
            const memberUserIds = members.map((member) => member.userId)

            const and = result.params.length > 0 ? ' AND ' : ''
            result.params.push(memberUserIds)
            result.where += `${and} users.id = ANY($${result.params.length}::uuid[])`
        }

        if ( 'isNotGroupMember' in query ) {
            const groupId = query.isNotGroupMember

            const canQueryGroupMembers = await this.permissionService.can(currentUser, 'query', 'GroupMember', { groupId: groupId })
            if ( canQueryGroupMembers !== true ) {
                this.core.logger.warn(`User attempting to query GroupMembers for Group(${groupId}) without permission.`)
                return { emptyResult: true }
            }

            const members = await this.groupMemberDAO.getGroupMembers(groupId)
            const memberUserIds = members.map((member) => member.userId)

            const and = result.params.length > 0 ? ' AND ' : ''
            result.params.push(memberUserIds)
            result.where += `${and} users.id != ALL($${result.params.length}::uuid[])`
        }

        if ( 'sort' in query ) {
            if ( query.sort === 'newest' ) {
                result.order = 'users.created_date desc'
            } else if ( query.sort === 'oldest' ) {
                result.order = 'users.created_date asc'
            } else if ( query.sort === 'relevance' ) {
                // Skip.  We'll have set the order above and we don't want to
                // override it.
            } else if ( query.sort === 'active'
                && result.fields === 'all'
                && this.core.features.has('feat-292-mau-tracking')
            ) {
                // Most recently active first, for the admin user list only:
                // anywhere else, the order would show who's been online.
                result.order = 'users.active_date desc nulls last, users.created_date desc'
            } else {
                result.order = 'users.created_date desc'
            }
        }

        if ( query.page && ! options.ignorePage ) {
            result.page = query.page
        } else if ( ! options.ignorePage ) {
            result.page = 1
        }

        return result

    }

    /**
     * GET /users
     *
     * Respond with a list of `users` matching the query in the meta/result
     * format.
     *
     * @param {Object} request  Standard Express request object.
     * @param {string} request.query.name   (Optional) A string to compare to
     * user's names for matches.  Compared using trigram matching.
     * @param {int} request.query.page    (Optional) A page number indicating
     * which page of results we want.
     * @param {string} request.query.sort (Optional) A sort parameter
     * describing how we want to sort users: 'newest' (the default), 'oldest',
     * 'relevance', or, for the admin list, 'active'.
     * @param {Object} response Standard Express response object.
     *
     * @returns {Promise}   Resolves to void.
     */
    async getUsers(request, response) {
        const currentUser = request.session.user
        if ( ! currentUser ) {
            throw new ControllerError(401, 'not-authenticated',
                `User attempting to query users without authenticating.`,
                `You must be authenticated to do that.`)
        }

        const query = await this.parseQuery(currentUser, request.query)

        if ( query.emptyResult ) {
            return response.status(200).json({
                meta: {
                    count: 0,
                    page: 1,
                    pageSize: 1,
                    numberOfPages: 1
                },
                relations: {},
                dictionary: {},
                list: []
            })
        }
        const meta = await this.userDAO.countUsers(query)
        const results = await this.userDAO.selectUsers(query)
        const relations = await this.getRelations(request.session.user, results, query.requestedRelations)

        return response.status(200).json({
            dictionary: results.dictionary,
            list: results.list,
            meta: meta,
            relations: relations
        })
    }

    /**
     * POST /users
     *
     * Create a new `user`.
     *
     * @param {Object} request  Standard Express request object.
     * @param {Object} response Standard Express response object.
     *
     * @returns {Promise}   Resolves to void.
     */
    async postUsers(request, response) {
        const currentUser = request.session.user

        let userErrors = []
        let resultingUsers = []

        // This is an invitation.
        if ( currentUser ) {
            // Only users who have confirmed their email may invite anyone,
            // as with every other action (see PermissionService.can()).
            if ( currentUser.status !== 'confirmed' ) {
                throw new ControllerError(403, 'not-authorized',
                    `User(${currentUser.id}) with status '${currentUser.status}' attempting to invite someone.`,
                    `You must confirm your email before you can invite anyone.`)
            }

            if ( Array.isArray(request.body) ) {
                for(const user of request.body) {
                    const [invitedUser, errors] = await this.userService.inviteUser(currentUser, user)
                    if ( errors.length > 0 ) {
                        userErrors.push(...errors)
                    }
                    if ( invitedUser !== null ) {
                        resultingUsers.push(invitedUser)
                    }
                }
            } else {
                const [invitedUser, errors] = await this.userService.inviteUser(currentUser, request.body)
                if ( errors.length > 0 ) {
                    userErrors.push(...errors)
                }
                if ( invitedUser !== null ) {
                    resultingUsers.push(invitedUser)
                }
            }
        }
        // This is a registration.
        else {
            try {
                const [registeredUser, errors] = await this.userService.registerUser(request.body)
                if ( errors.length > 0 ) {
                    userErrors.push(...errors)
                }
                if ( registeredUser !== null ) {
                    resultingUsers.push(registeredUser)

                    await this.sessionService.regenerateSession(request)
                    request.session.user = registeredUser
                }
            } catch (error) {
                if ( error instanceof ServiceError ) {
                    if ( error.type === 'underage' ) {
                        throw new ControllerError(430, 'underage',
                            `User is under age.`,
                            `You must be 18 years of age to use Communities.`)
                    } else {
                        throw error
                    }
                } else {
                    throw error
                }
            }
        }

        if ( userErrors.length > 0 ) {
            return this.sendUserErrors(response, 400, userErrors)
        }

        const userIds  = resultingUsers.map((u) => u.id)
        const results = await this.userDAO.selectUsers({
            where: `users.id = ANY($1::uuid[])`,
            params: [ userIds ]
        })

        const relations = await this.getRelations(request.session.user, results)
        relations.users = results.dictionary

        response.status(201).json({
            entity: request.session.user,
            relations: relations
        })
    }

    /**
     * GET /user/:id
     *
     * Get details for a single user.
     *
     * @param {Object} request  Standard Express request object.
     * @param {int} request.params.id   The id of the user we wish to retrieve.
     * @param {Object} response Standard Express response object.
     *
     * @returns {Promise}   Resolves to void.
     */
    async getUser(request, response) {
        const currentUser = request.session.user
        if ( ! currentUser ) {
            throw new ControllerError(401, 'not-authenticated',
                `User attempting to retrieve user without authentication.`,
                `You must be authenticated to retrieve that resource.`)
        }

        const userId = request.params.id

        const canModerateSite = await this.permissionService.can(currentUser, 'moderate', 'Site')
        if ( currentUser && currentUser?.id !== userId && canModerateSite !== true) {
            const relationship = await this.userRelationshipsDAO.getUserRelationshipByUserAndRelation(currentUser.id, userId)
            if ( relationship?.status === 'blocked' && currentUser.id === relationship?.relationId) {
                throw new ControllerError(404, 'not-found',
                    `User(${currentUser.id}) attempting to view User(${userId}) who blocked them.`,
                    `Either that user doesn't exist or you don't have permissions to view them.`)
            }
        }

        let results = null
        if ( currentUser && currentUser.id === userId) {
            results = await this.userDAO.selectUsers({ where: `users.id = $1 AND users.status != 'invited' ${ canModerateSite !== true ? `AND users.status != 'banned'` : ''}`, params: [ userId ], fields: 'all' })
        } else {
            results = await this.userDAO.selectUsers({ where: `users.id = $1 AND users.status != 'invited' ${ canModerateSite !== true ? `AND users.status != 'banned'` : ''}`, params: [ userId ]})
        }

        if ( ! results.dictionary[userId] ) {
            throw new ControllerError(404, 'not-found', `User(${userId}) not found.`)
        }

        const user = results.dictionary[userId]

        if ( user.siteModerationId !== undefined && user.siteModerationId !== null ) {
            const moderation = await this.siteModerationDAO.getSiteModerationById(user.siteModerationId)
            if ( moderation === null ) {
                throw new ControllerError(404, 'not-found',
                    `User(${user.id}) has a SiteModeration(${user.siteModerationId}) that we couldn't find.`,
                    `Either that user doesn't exist or you don't have permission to see it.`)
            }

            if ( moderation.status === 'rejected' && currentUser.id !== userId && canModerateSite !== true ) {
                throw new ControllerError(403, 'not-authorized',
                    `User(${currentUser.id}) attempting to access rejected User(${user.id}).`,
                    `That user has been removed by site moderators.`)
            }
        }

        const relations = await this.getRelations(currentUser, results)

        return response.status(200).json({
            entity: results.dictionary[userId],
            relations: relations
        })
    }

    /**
     * Check whether a patch would change what's on a user's profile.
     *
     * `PATCH /user/:id` also saves settings, notices, passwords and more, and
     * the profile form sends its fields whether or not they've changed, so
     * finding one in the patch isn't enough.
     *
     * @param {User} user The patch.
     * @param {User} existing The user as they are now, with all their fields.
     *
     * @returns {boolean} True if a profile field in the patch is different.
     * An empty field is the same as one that isn't set.
     */
    changesProfile(user, existing) {
        return PROFILE_FIELDS.some((field) => field in user && (user[field] ?? '') !== (existing[field] ?? ''))
    }

    /**
     * PATCH /user/:id
     *
     * Update an existing user from a patch.
     *
     * A change to their profile clears site moderators' approval of it, so it
     * can be flagged again. A flag that's waiting for them, or a removal,
     * stays.
     *
     * @param {Object} request  Standard Express request object.
     * @param {int} request.params.id   The id of the user we wish to update.
     * @param {Object} request.body The patch we wish to user to update the
     * user.  May include any fields from the `user` object.  Some fields come
     * with additional requirements, noted below.
     * @param {string} request.body.password    (Optional) If this field is
     * included then the body must also include either an `oldPassword` field
     * or a `token` corresponding to either a valid 'reset-password' token or a
     * valid 'invitation' token.
     * @param {string} request.body.token Required if `request.body.password`
     * is included and `request.body.oldPassword` is not.
     * @param {string} request.body.oldPassword Required if
     * `request.body.password` is included and `request.body.token` is not.
     * @param {Object} response Standard Express response object.
     *
     * @returns {Promise}   Resolves to void.
     */
    async patchUser(request, response) {
        const user = request.body
        const id = request.params.id

        // We need to leave this here, because iPhones will auto-capitalize
        // form inputs and, since we force lower case elsewhere, this can
        // result in a situation where the user changes their email, it gets
        // capitalized, and then they cannot log in.
        //
        // TECHDEBT In the long run, this should be handled by Schema.clean()
        if ( 'email' in user ) {
            user.email = user.email.toLowerCase().trim()
        }

        /*************************************************************
         * Permissions Checking and Input Validation
         *
         * Permissions:
         * 1. User must be logged in.
         * 2. User being patched must be the same as the logged in user.
         * 2a. :id must equal request.session.user.id
         * 2b. :id must equal request.body.id
         * 3. User(:id) must exist.
         * 4. If a password is included, then oldPassword or a valid token are
         * required.
         * 5. If an email is included, then oldPassword is required.
         *
         * **********************************************************/

        const currentUser = request.session.user

        // ================= Initial Validation ===============================
        // Do some basic initial validation before we determine what type of
        // PATCH is taking place. Ensure the user is authenticated or has
        // a token.  Make sure the route and body match.  Make sure we're
        // PATCHing a user that actually exists.

        // 1. User must be logged in unless they are using  token.
        if ( ! currentUser && ! user.token ) {
            throw new ControllerError(401, 'not-authenticated',
                `Unauthenticated user attempting to update user(${user.id}).`,
                `You must be authenticated to update a user.`)
        }

        // 2b. :id must equal request.body.id
        if ( id != user.id ) {
            throw new ControllerError(403, 'not-authorized',
                `Route User(${id}) does not match body User(${user.id}).`,
                `Route and body must match.`)
        }

        const existingUsers = await this.userDAO.selectUsers({ where: `users.id = $1`, params: [ id ], fields: 'all' })

        // 3. User(:id) must exist.
        if ( ! existingUsers.dictionary[id] ) {
            throw new ControllerError(404, 'not-found',
                `Attempt to update a User(${id}) that doesn't exist.`,
                `Either that user doesn't exist or you don't have permissions to view them.`)
        }

        const existingUser = existingUsers.dictionary[id]

        // ======== Multi-factor Authentication Path ==========================
        // The PATCH endpoint is used to enable multi-factor authentication.
        // This is a different code path from standard user update and
        // overrides all other user updates. If the key
        // `authenticationMultifactorState` is present in a user patch, then
        // this is a multi-factor authentication configuration and that
        // overrides.

        if ( 'authenticationMultifactorState' in user ) {
            // We allow users to update their password with a correct token.  But
            // we don't want them to be able to update their multifactor auth state
            // with a token.  To do that, they must be fully logged in.
            if ( ! currentUser ) {
                throw new ControllerError(403, 'not-authorized',
                    `Unauthenticated user attempting to initial multi-factor authentication.`,
                    `You must be authenticated to update a user.`)

            }

            // User's can only turn on multi-factor authentication for
            // themselves.
            if ( currentUser.id !== id ) {
                throw new ControllerError(403, 'not-authorized',
                    `User(${currentUser.id}) attempting to alter multifactor setup for User(${id}).`,
                    `You may only setup multifactor authentication for yourself.`)
            }

            if ( user.authenticationMultifactorState === 'disabled' ) {
                await this.multifactorAuthenticationService.disable(id)

                const results = await this.userDAO.selectUsers({
                    where: `users.id = $1`,
                    params: [ id ],
                    fields: 'all'
                })

                // Update the session!  If we don't do this, the session and
                // the user will get out of sync.
                request.session.user = results.dictionary[id]

                await this.emailService.sendMFAAlert(request.session.user, 'disabled')

                const relations = await this.getRelations(currentUser, results)

                return response.status(200).json({
                    entity: results.dictionary[id],
                    relations: relations
                })
            } else if ( user.authenticationMultifactorState === 'pending' ) {
                const secret = await this.multifactorAuthenticationService.initialize(id)

                const results = await this.userDAO.selectUsers({
                    where: `users.id = $1`,
                    params: [ id ],
                    fields: 'all'
                })

                // Update the session!  If we don't do this, the session and
                // the user will get out of sync.
                request.session.user = results.dictionary[id]

                const relations = await this.getRelations(currentUser, results)

                return response.status(200).json({
                    entity: results.dictionary[id],
                    relations: relations,
                    multifactorSecret: secret
                })
            }

            // If we get here, the user attempted to update with an invalid value.  Return an error.
            throw new ControllerError(400, 'invalid',
                `User attempted to update User.authenticationMultifactorState with invalid value.`,
                `'${user.authenticationMultifactorState}' is not a valid value.  Value values are 'pending' or 'disabled'.`)
        }

        // ======== PATCH Type Determination and Authentication ===============
        // There are a number of circumstances where the User can be PATCHed,
        // with different requirements for the level of authentication and
        // different restrictions for what can be updated.  We need to
        // determine which one this is.
        //
        // Determine what type of patch is taking place:
        // - password-reset: The user is reseting their own password using a
        //      token.
        // - invitation-acceptance: The user is accepting an invite using a
        //      token.
        // - edit: The user is editing their profile without authenticating.
        // - authenticated-edit: The user has reauthenticated to in order to
        //      edit sensitive parts of their profile.
        // - admin-edit: An admin is editing the user in some way.

        let type = null
        let token = null

        // First, check their token authentication. This checks two types:
        //
        // - password-reset
        // - invitation-acceptance
        //
        if ( user.token ) {
            try {
                token = await this.tokenService.validateToken(user.token, [ 'reset-password', 'invitation' ])
            } catch (error ) {
                request.logger.error(`Error validating token: `, error)
                if ( error instanceof ServiceError) {
                    throw new ControllerError(403, 'not-authorized', error.message, `Invalid token.`)
                } else if ( error instanceof DAOError ) {
                    throw new ControllerError(403, 'not-authorized', error.message, `Invalid token.`)
                } else {
                    throw error
                }
            }

            if ( currentUser && token.userId !== currentUser.id ) {
                throw new ControllerError(400, 'logged-in',
                    `User(${currentUser.id}) attempted to use token for User(${token.userId}).`,
                    `You are currently logged in with another user.  Please log out first.`)
            }

            if ( token.userId != user.id ) {
                throw new ControllerError(403, 'not-authorized',
                    `User(${user.id}) attempted to change their password with a valid token that wasn't theirs!`,
                    `Invalid token.`)
            }

            // Set the type based on the token type.
            if ( token.type === 'reset-password' ) {
                type = 'password-reset'
            } else if ( token.type === 'invitation' ) {
                type = 'invitation-acceptance'
            } else {
                throw new ControllerError(400, 'invalid',
                    `Attempt to PATCH with an invalid token type: ${token.type}.`,
                    `Invalid token.`)
            }

            // Token was valid.  Clean it off the user object before we use
            // it as a patch.
            delete user.token
        }

        // Next check to see if they sent their password.  If they did and the
        // authentication is successful, then this is:
        //
        // - authenticated-edit
        //
        else if ( user.oldPassword) {
            try {
                const existingUserId = await this.auth.authenticateUser({
                    email: request.session.user.email,
                    password: user.oldPassword
                })

                if ( existingUserId != user.id) {
                    throw new ControllerError(403, 'not-authorized',
                        `User(${user.id}) gave credentials that matched User(${existingUserId})!`)
                }

                // OldPassword was valid and the user successfully
                // authenticated. Now clean it off the user object before
                // we use it as a patch.
                delete user.oldPassword


                // They've successfully authenticated with old password.
                type = 'authenticated-edit'
            } catch (error ) {
                if ( error instanceof ServiceError ) {
                    if ( error.type == 'authentication-failed' || error.type == 'no-user' || error.type == 'no-user-password' ) {
                        throw new ControllerError(403, 'not-authorized',
                            error.message,
                            'Your password was incorrect.')
                    } else if ( error.type == 'multiple-users' ) {
                        throw new ControllerError(500, 'server-error',
                            error.message,
                            'Multiple users found for your credentials. This is a bug, please report it!')
                    } else if ( error.type == 'no-credential-password' ) {
                        throw new ControllerError(400, 'invalid',
                            error.message,
                            `Your current password is required.`)
                    } else if ( error.type == 'authentication-timeout' ) {
                        throw new ControllerError(429, 'authentication-timeout',
                            error.message,
                            `Too many attempts.  Please wait 15 minutes and try again.`)
                    } else {
                        throw error
                    }
                } else {
                    throw error
                }
            }
        }

        // If the current user isn't the user being edited, but is an admin or
        // superadmin, then this is an:
        //
        // - admin-edit
        //
        else if ( currentUser.id !== existingUser.id
            && (currentUser.siteRole === 'admin' || currentUser.siteRole === 'superadmin'))
        {
            type = 'admin-edit'
        }

        // Otherwise this is an:
        //
        // - edit
        //
        else {
            type = 'edit'
        }

        // ================== Validation ======================================
        // Now that we know what we're doing, we need to validate the PATCH
        // that has been sent to us.

        // 2. User being patched must be the same as the logged in user or the
        // logged in user must be an admin.
        if ( type !== 'admin-edit' && currentUser && currentUser.id != id) {
            throw new ControllerError(403, 'not-authorized',
                `User(${request.session.user.id}) attempted to update another user(${id}).`,
                `You may not update a user other than yourself.`)
        }

        // General user validation.
        const validationErrors = await this.validationService.validateUser(user, existingUser, type)
        if ( validationErrors.length > 0 ) {
            const errorString = validationErrors.reduce((string, error) => `${string}\n${error.message}`, '')
            const logString = validationErrors.reduce((string, error) => `${string}\n${error.log}`, '')
            throw new ControllerError(400, 'invalid',
                `User submitted an invalid user: ${logString}`,
                errorString)
        }

        const age = shared.lib.date.getAgeFromDate(user.birthdate)
        if ( age < 18 ) {
            // If the user is a pending invitation, then we need to delete
            // their data.  We don't want to delete their data *unless* it's a
            // pending invitation, because we don't want to delete them if they
            // hit this through a bug somehow.
            if ( existingUser.status === 'invited' ) {
                await this.userDAO.deleteUser(existingUser)
            }

            throw new ControllerError(430, 'underage',
                `User(${user.email}) is under age (${user.birthdate}).`,
                `You must be 18 years of age to use Communities.`)
        }

        // ================== Update ==========================================
        // Execute the update, making any changes to the PATCH that we need to.

        // If they included their password, hash it before we put it in the
        // database.
        if( user.password ) {
            user.password  = this.auth.hashPassword(user.password)
        }

        // If they included an email, determine whether we need to change their status.
        if ( user.email ) {
            // If this is an invitation and they aren't changing their email, then go
            // ahead and confirm it since the token they are using came from their email.
            if ( type === 'invitation-acceptance' && user.email === existingUser.email ) {
                user.status = 'confirmed'
            } else if ( user.email != existingUser.email ) {
                // Otherwise, if we're about to change their email, then the
                // new email is unconfirmed. Make sure to update the status.
                user.status = 'unconfirmed'

                // We're going to email it, and it might not be theirs.
                if ( await this.emailService.recordRequest(user.email) !== true ) {
                    throw new ControllerError(429, 'too-many-emails',
                        `User(${existingUser.id}) attempted to change to an email that's been sent too many requests.`,
                        `Too many emails have been requested for that address.  Please wait 15 minutes and try again.`)
                }
            }
        }

        // Moderators approved the profile as it was, not as it's about to be.
        // Clear their approval before the edit, so that if either fails we're
        // never left with an edited profile that's still approved.
        if ( this.core.features.has('feat-408-flag-profiles-and-groups') && this.changesProfile(user, existingUser) ) {
            await this.siteModerationDAO.deleteApprovedSiteModerationByUserProfileId(existingUser.id)
        }

        if ( existingUser.fileId && user.fileId !== undefined && existingUser.fileId != user.fileId ) {
            await this.fileService.deleteFileById(existingUser.fileId)
        }

        await this.userDAO.updateUser(user)

        // ================== Follow Up =======================================
        // We've finished the update, now we need to do any follow up: sending
        // notifications, cleaning up, setting tokens, etc.

        // Issue #132 - We're going to allow the user's email to be returned in this case,
        // because only authenticated users or admins may call this endpoint.
        const results = await this.userDAO.selectUsers({ where: 'users.id=$1', params: [user.id], fields: 'all' })

        if ( ! results.dictionary[user.id] ) {
            throw new ControllerError(500, 'server-error', `Failed to find user(${user.id}) after update!`)
        }

        const entity = results.dictionary[user.id]

        // If we get to this point, we know the user being updated is the same
        // as the user in the session or is a new user registering from an
        // invite.  Update the session.  We don't need to pull the full
        // session, because if this is a registration, then the page will be
        // refreshed and GET /authentication will be called which will pull the
        // full session.
        //
        // NOTE: We do not want to update the user for password resets.  OWASP
        // guidances says not to log the user in after resetting their
        // password. It would allow them to skip the MFA flow.
        //
        // TECHDEBT This isn't the cleanest flow, and it's probably going to
        // prove a bit brittle.
        if ( (currentUser && currentUser.id === entity.id )
            || ( type === 'invitation-acceptance'))
        {
            // If this is an invitation acceptance, then we want to regenerate
            // the session.
            if ( type === 'invitation-acceptance' ) {
                await this.sessionService.regenerateSession(request)
            }
            request.session.user = entity
        }

        // If they updated their password, then we need to notify them.
        if ( ( type === 'authenticated-edit' && 'password' in user ) || type === 'password-reset' ) {
            await this.emailService.sendPasswordChangeAlert(entity)
        }

        // If the user's status has been set to 'banned', then we need to
        // destroy their sessions and log them out.
        if ( entity.status === 'banned' ) {
            await this.sessionService.deleteSessionsForUser(entity.id)
        }

        // If they changed their password, then we need to destroy all sessions
        // but the current one.
        //
        // If this is a password reset, then they won't have a current session.
        if ( type === 'password-reset' ) {
            await this.sessionService.deleteSessionsForUser(entity.id)
        } else if ( type === 'authenticated-edit' && 'password' in user ) {
            await this.sessionService.deleteSessionsForUserExcept(entity.id, request.sessionID)
        }


        // If we've changed the email, then we need to send out a new
        // confirmation token.
        if ( entity.email != existingUser.email ) {
            const token = await this.tokenService.createToken({
                type: 'email-confirmation',
                userId: entity.id
            })

            await this.emailService.sendEmailConfirmation(entity, token)
        }

        if ( type === 'invitation-acceptance' || type === 'password-reset' ) {
            // Delete the token now that we're done with it.
            await this.tokenDAO.deleteToken(token)
        }

        const relations = await this.getRelations(currentUser, results)

        return response.status(200).json({
            entity: entity,
            relations: relations
        })
    }

    /**
     * Get the users in `userIds` who can view `post`, a post that isn't in a
     * group, by the rules of `permissions.Post.canViewPost()` in
     * packages/shared, in one query rather than a permission check per user:
     *
     * - Only confirmed users can view anything.
     * - Site moderators can view every post.
     * - The author can view their own post.
     * - Nobody in a block with the author can view it.
     * - Anyone else can view a public post, and only the author's confirmed
     *   friends a private one.
     *
     * @param {string[]} userIds
     * @param {Post} post   A post with no `groupId`.
     *
     * @returns {Promise<string[]>} The ids of those who can view it.
     */
    async getUsersWhoCanViewFeedPost(userIds, post) {
        if ( userIds.length <= 0 ) {
            return []
        }

        const results = await this.core.database.query(`
            SELECT users.id FROM users
                WHERE users.id = ANY($1::uuid[])
                    AND users.status = 'confirmed'
                    AND (
                        users.site_role IN ('moderator', 'admin', 'superadmin')
                        OR users.id = $2
                        OR EXISTS (
                            SELECT 1 FROM user_relationships
                                WHERE ( ( user_relationships.user_id = users.id AND user_relationships.friend_id = $2 )
                                        OR ( user_relationships.user_id = $2 AND user_relationships.friend_id = users.id ) )
                                    AND user_relationships.status = 'confirmed'
                        )
                        OR ( $3 = 'public' AND NOT EXISTS (
                            SELECT 1 FROM user_relationships
                                WHERE ( ( user_relationships.user_id = users.id AND user_relationships.friend_id = $2 )
                                        OR ( user_relationships.user_id = $2 AND user_relationships.friend_id = users.id ) )
                                    AND user_relationships.status = 'blocked'
                        ))
                    )
        `, [ userIds, post.userId, post.visibility ])

        return results.rows.map((row) => row.id)
    }

    /**
     * Get the ids of the groups a user is a member of (in any status) or has
     * posted in: the groups whose totals change when the user is deleted.
     *
     * Only used when the `feat-484-find-active-groups` feature, which keeps
     * the totals, is enabled. Otherwise there's nothing to recount.
     *
     * @param {string} userId
     *
     * @returns {Promise<string[]>}
     */
    async getGroupIdsForUser(userId) {
        if ( ! this.core.features.has('feat-484-find-active-groups') ) {
            return []
        }

        const results = await this.core.database.query(`
            SELECT group_id FROM group_members WHERE user_id = $1
            UNION
            SELECT group_id FROM posts WHERE user_id = $1 AND group_id IS NOT NULL
        `, [ userId ])

        return results.rows.map((row) => row.group_id)
    }

    /**
     * Count each group's members and posts again, and find its most recent
     * post, the way joining, leaving and deleting a post do
     * (GroupMemberController and PostController).
     *
     * @param {string[]} groupIds
     *
     * @returns {Promise<void>}
     */
    async recountGroupTotals(groupIds) {
        for (const groupId of groupIds) {
            await this.core.database.query(`
                UPDATE groups SET
                    total_members = ( SELECT count(*) FROM group_members WHERE group_members.group_id = $1 AND group_members.status = 'member' ),
                    total_posts = ( SELECT count(*) FROM posts LEFT OUTER JOIN group_moderation ON group_moderation.group_id = posts.group_id AND group_moderation.post_id = posts.id AND group_moderation.post_comment_id IS NULL WHERE posts.group_id = $1 AND (group_moderation.status IS NULL OR group_moderation.status = 'approved') ),
                    most_recent_post_date = ( SELECT MAX(posts.created_date) FROM posts LEFT OUTER JOIN group_moderation ON group_moderation.group_id = posts.group_id AND group_moderation.post_id = posts.id AND group_moderation.post_comment_id IS NULL WHERE posts.group_id = $1 AND (group_moderation.status IS NULL OR group_moderation.status = 'approved') )
                WHERE id = $1
            `, [ groupId ])
        }
    }

    /**
     * DELETE /user/:id
     *
     * Delete an existing user.
     */
    async deleteUser(request, response) {
        const currentUser = request.session.user

        if ( ! currentUser ) {
            throw new ControllerError(401, 'not-authenticated',
                `User attempting to submit friend request is not authenticated.`,
                `You may not submit a friend request without authenticating.`)
        }

        const userId = request.params.id

        const canAdminSite = await this.permissionService.can(currentUser, 'admin', 'Site')
        if ( userId !== currentUser.id && canAdminSite !== true ) {
            throw new ControllerError(403, 'not-authorized',
                `User(${currentUser.id}) attempting to delete User(${userId}) without permission.`,
                `You may not delete another user, only yourself.`)
        }

        if ( currentUser.status === 'banned' && canAdminSite !== true) {
            throw new ControllerError(403, 'not-authorized',
                `User(${currentUser.id}) attempting to delete themselves, but they are banned.`,
                `You are banned, you may not delete yourself.`)
        }

        // Cancel the user's monthly contributions before deleting anything.
        // If Stripe fails, keep the account, so nobody is left deleted but
        // still being charged: they (or the admin) can try again.
        if ( this.core.features.has(ContributionService.FEATURE) ) {
            const user = await this.userDAO.getUserById(userId, [ 'status', 'email' ])
            if ( user !== null ) {
                try {
                    await this.contributionService.cancelAllForUser(user)
                } catch (error) {
                    this.core.logger.error(error)
                    throw new ControllerError(503, 'contribution-cancellation-failed',
                        `User(${currentUser.id}) attempting to delete User(${userId}), but we couldn't cancel their contributions: ${error.type ?? ''} ${error.message}`,
                        `We couldn't cancel the account's monthly contribution, so we haven't deleted the account.  Please try again later.`)
                }
            }
        }

        // If this is the current user deleting themselves, then we'll keep
        // their current session and destroy it below.  Otherwise, delete all
        // their sesions.
        if ( userId === currentUser.id ) {
            await this.sessionService.deleteSessionsForUserExcept(userId, request.sessionID)
        } else {
            await this.sessionService.deleteSessionsForUser(userId)
        }

        // Deleting the user deletes their group memberships and their group
        // posts with them, so find the groups they were in or posted in
        // before they're gone, to count those groups' totals again after.
        const groupIds = await this.getGroupIdsForUser(userId)

        await this.userDAO.deleteUser({ id: userId })

        await this.recountGroupTotals(groupIds)

        if ( userId === currentUser.id ) {
            await this.sessionService.destroySession(request)
        }

        response.status(200).json(null)
    }

}
