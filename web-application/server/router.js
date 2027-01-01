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
/**************************************************************************************************
 *         API Router v0
 *
 * This is the RESTful API router.  It contains all of our backend API routes.
 *
 * NOTE: This file is versioned and loaded on ``/api/0.0.0/``.  So ``/users`` is
 * really ``/api/0.0.0/users``.  This is so that we can load multiple versions
 * of the api as we make changes and leave past versions still accessible.
 **************************************************************************************************/
module.exports = function(core) {
    const express = require('express')

    const rateLimit = require('./middleware/rateLimit')
    const { createVideoUploadMiddleware, createImageUploadMiddleware } = require('./middleware/upload')

    const ControllerError = require('./errors/ControllerError')

    const router = express.Router()

    /******************************************************************************
     * System
     ******************************************************************************/
    const SystemController = require('./controllers/SystemController')
    const systemController = new SystemController(core)

    router.get('/system/initialization', rateLimit(core, 2400), function(request, response, next) {
        systemController.getInitialization(request, response).catch(function(error) {
            next(error)
        })
    })

    router.post('/system/initialization', rateLimit(core, 2400), function(request, response, next) {
        systemController.postInitialization(request, response).catch(function(error) {
            next(error)
        })
    })

    router.get('/system/version', rateLimit(core, 2400), function(request, response, next) {
        systemController.getVersion(request, response).catch(function(error) {
            next(error)
        })
    })

    // The client sends about five of these each time it's loaded, logged in or
    // not.
    router.post('/system/log', rateLimit(core, 240, { addressLimit: 2400 }), function(request, response, next) {
        systemController.postLog(request, response).catch(function(error) {
            next(error)
        })
    })

    /******************************************************************************
     * Assets
     * ****************************************************************************/
    const AssetController = require('./controllers/AssetController')
    const assetController = new AssetController(core)

    router.get('/assets/:name', rateLimit(core, 2400), function(request, response, next) {
        assetController.getAsset(request, response).catch(function(error) {
            next(error)
        })
    })

    /******************************************************************************
     * Feature Flag Management and Migration Rest Routes
     *****************************************************************************/
    const FeatureController = require('./controllers/FeatureController')
    const featureController = new FeatureController(core)

    router.get('/features', rateLimit(core, 2400), function(request, response, next) {
        featureController.getFeatures(request, response).catch(function(error) {
            next(error)
        })
    })

    router.post('/features', rateLimit(core, 30), function(request, response, next) {
        featureController.postFeatures(request, response).catch(function(error) {
            next(error)
        })
    })

    router.get('/feature/:name', rateLimit(core, 2400), function(request, response, next) {
        featureController.getFeature(request, response).catch(function(error) {
            next(error)
        })
    })

    router.patch('/feature/:name', rateLimit(core, 30), function(request, response, next) {
        featureController.patchFeature(request, response).catch(function(error) {
            next(error)
        })
    })

    router.delete('/feature/:name', rateLimit(core, 30), function(request, response, next) {
        featureController.deleteFeature(request, response).catch(function(error) {
            next(error)
        })
    })

    /**************************************************************************
     * Job REST Routes
     **************************************************************************/
    const JobController = require('./controllers/JobController')
    const jobController = new JobController(core)

    /*router.get('/queue/:queue/jobs', rateLimit(core, 2400), function(request, response, next) {
        jobController.getJobs(request, response).catch(function(error) {
            next(error)
        })
    })*/

    router.post('/queue/:queue/jobs', rateLimit(core, 30), function(request, response, next) {
        jobController.postJob(request, response).catch(function(error) {
            next(error)
        })
    })

    router.get('/queue/:queue/job/:id', rateLimit(core, 2400), function(request, response, next) {
        jobController.getJob(request, response).catch(function(error) {
            next(error)
        })
    })

    router.patch('/queue/:queue/job/:id', rateLimit(core, 30), function(request, response, next) {
        jobController.patchJob(request, response).catch(function(error) {
            next(error)
        })
    })

    router.delete('/queue/:queue/job/:id', rateLimit(core, 30), function(request, response, next) {
        jobController.deleteJob(request, response).catch(function(error) {
            next(error)
        })
    })

    /******************************************************************************
     *          File REST Routes
     ******************************************************************************/
    const FileController = require('./controllers/FileController')
    const fileController = new FileController(core)

    // The client uploads a gallery's images, up to 30, all at once, and deletes
    // them the same way when a draft is discarded. This, and the limit on
    // `DELETE /file/:id`, leave room for two full galleries a minute.
    router.post('/upload/:id/image', rateLimit(core, 60), createImageUploadMiddleware(), function(request, response, next) {
        fileController.uploadImage(request, response).catch(function(error) {
            next(error)
        })
    })

    router.post('/upload/:id/video', rateLimit(core, 30), createVideoUploadMiddleware(), function(request, response, next) {
        fileController.uploadVideo(request, response).catch(function(error) {
            next(error)
        })
    })

    router.post('/files', rateLimit(core, 30), function(request, response, next) {
        fileController.postFiles(request, response).catch(function(error) {
            next(error)
        })
    })

    router.get('/file/:id/source', rateLimit(core, 2400), function(request, response, next) {
        fileController.getFileSource(request, response).catch(function(error) {
            next(error)
        })
    })

    router.get('/file/:id', rateLimit(core, 2400), function(request, response, next) {
        fileController.getFile(request, response).catch(function(error) {
            next(error)
        })
    })

    router.patch('/file/:id', rateLimit(core, 30), function(request, response, next) {
        fileController.patchFile(request, response).catch(function(error) {
            next(error)
        })
    })

    router.delete('/file/:id', rateLimit(core, 60), function(request, response, next) {
        fileController.deleteFile(request, response).catch(function(error) {
            next(error)
        })
    })

    /******************************************************************************
     *          User REST Routes
     ******************************************************************************/
    const UserController = require('./controllers/UserController')
    const userController = new UserController(core)

    // Get a list of all users.
    router.get('/users', rateLimit(core, 2400), function(request, response, next) {
        userController.getUsers(request, response).catch(function(error) {
            next(error)
        })
    })

    // Create a new user
    router.post('/users', rateLimit(core, 30), function(request, response, next) {
        userController.postUsers(request, response).catch(function(error) {
            next(error)
        })
    })

    // Get the details of a single user
    router.get('/user/:id', rateLimit(core, 2400), function(request, response, next) {
        userController.getUser(request, response).catch(function(error) {
            next(error)
        })
    })

    // Edit an existing user with partial data.
    router.patch('/user/:id', rateLimit(core, 30), function(request, response, next) {
        userController.patchUser(request, response).catch(function(error) {
            next(error)
        })
    })

    // Delete an existing user.
    router.delete('/user/:id', rateLimit(core, 30), function(request, response, next) {
        userController.deleteUser(request, response).catch(function(error) {
            next(error)
        })
    })

    /******************************************************************************
     *          User Relationship REST Routes
     ******************************************************************************/
    const UserRelationshipController = require('./controllers/UserRelationshipController')
    const userRelationshipController = new UserRelationshipController(core)

    router.get('/user/:userId/relationships', rateLimit(core, 2400), function(request, response, next) {
        userRelationshipController.getUserRelationships(request, response).catch(function(error) {
            next(error)
        })
    })

    router.post('/user/:userId/relationships', rateLimit(core, 60), function(request, response, next) {
        userRelationshipController.postUserRelationships(request, response).catch(function(error) {
            next(error)
        })
    })

    router.get('/user/:userId/relationship/:relationId', rateLimit(core, 2400), function(request, response, next) {
        userRelationshipController.getUserRelationship(request, response).catch(function(error) {
            next(error)
        })
    })

    router.patch('/user/:userId/relationship/:relationId', rateLimit(core, 60), function(request, response, next) {
        userRelationshipController.patchUserRelationship(request, response).catch(function(error) {
            next(error)
        })
    })

    router.delete('/user/:userId/relationship/:relationId', rateLimit(core, 60), function(request, response, next) {
        userRelationshipController.deleteUserRelationship(request, response).catch(function(error) {
            next(error)
        })
    })

    /******************************************************************************
     *          Contribution REST Routes
     *
     * Every request goes to Stripe, so the limits are lower than usual.
     ******************************************************************************/
    const ContributionController = require('./controllers/ContributionController')
    const contributionController = new ContributionController(core)

    router.get('/user/:userId/contributions', rateLimit(core, 60), function(request, response, next) {
        contributionController.getContributions(request, response).catch(function(error) {
            next(error)
        })
    })

    router.post('/user/:userId/contribution_links', rateLimit(core, 10), function(request, response, next) {
        contributionController.postContributionLinks(request, response).catch(function(error) {
            next(error)
        })
    })

    router.delete('/user/:userId/contribution/:id', rateLimit(core, 10), function(request, response, next) {
        contributionController.deleteContribution(request, response).catch(function(error) {
            next(error)
        })
    })

    router.post('/user/:userId/contribution/:id/portal_sessions', rateLimit(core, 10), function(request, response, next) {
        contributionController.postContributionPortalSessions(request, response).catch(function(error) {
            next(error)
        })
    })

    /**************************************************************************
     * Groups REST routes
     * ************************************************************************/
    const GroupController = require('./controllers/GroupController')
    const groupController = new GroupController(core)

    router.get('/groups', rateLimit(core, 2400), function(request, response, next) {
        groupController.getGroups(request, response).catch(function(error) {
            next(error)
        })
    })

    router.post('/groups', rateLimit(core, 15), function(request, response, next) {
        groupController.postGroups(request, response).catch(function(error) {
            next(error)
        })
    })

    router.get('/group/:id', rateLimit(core, 2400), function(request, response, next) {
        groupController.getGroup(request, response).catch(function(error) {
            next(error)
        })
    })

    router.patch('/group/:id', rateLimit(core, 30), function(request, response, next) {
        groupController.patchGroup(request, response).catch(function(error) {
            next(error)
        })
    })

    router.delete('/group/:id', rateLimit(core, 30), function(request, response, next) {
        groupController.deleteGroup(request, response).catch(function(error) {
            next(error)
        })
    })

    /**************************************************************************
     * GroupMembers REST routes
     **************************************************************************/
    const GroupMemberController = require('./controllers/GroupMemberController')
    const groupMemberController = new GroupMemberController(core)

    router.get('/group/:groupId/members', rateLimit(core, 4800), function(request, response, next) {
        groupMemberController.getGroupMembers(request, response).catch(function(error) {
            next(error)
        })
    })

    router.post('/group/:groupId/members', rateLimit(core, 120), function(request, response, next) {
        groupMemberController.postGroupMembers(request, response).catch(function(error) {
            next(error)
        })
    })

    router.get('/group/:groupId/member/:userId', rateLimit(core, 4800), function(request, response, next) {
        groupMemberController.getGroupMember(request, response).catch(function(error) {
            next(error)
        })
    })

    router.patch('/group/:groupId/member/:userId', rateLimit(core, 120), function(request, response, next) {
        groupMemberController.patchGroupMember(request, response).catch(function(error) {
            next(error)
        })
    })

    router.delete('/group/:groupId/member/:userId', rateLimit(core, 120), function(request, response, next) {
        groupMemberController.deleteGroupMember(request, response).catch(function(error) {
            next(error)
        })
    })

    /**************************************************************************
     * GroupModeration REST routes
     **************************************************************************/
    const GroupModerationController = require('./controllers/GroupModerationController')
    const groupModerationController = new GroupModerationController(core)

    router.get('/group/:groupId/moderations', rateLimit(core, 2400), function(request, response, next) {
        groupModerationController.getGroupModerations(request, response).catch(function(error) {
            next(error)
        })
    })

    router.post('/group/:groupId/moderations', rateLimit(core, 120), function(request, response, next) {
        groupModerationController.postGroupModerations(request, response).catch(function(error) {
            next(error)
        })
    })

    router.get('/group/:groupId/moderation/:id', rateLimit(core, 2400), function(request, response, next) {
        groupModerationController.getGroupModeration(request, response).catch(function(error) {
            next(error)
        })
    })

    router.patch('/group/:groupId/moderation/:id', rateLimit(core, 120), function(request, response, next) {
        groupModerationController.patchGroupModeration(request, response).catch(function(error) {
            next(error)
        })
    })

    router.delete('/group/:groupId/moderation/:id', rateLimit(core, 120), function(request, response, next) {
        groupModerationController.deleteGroupModeration(request, response).catch(function(error) {
            next(error)
        })
    })

    /**************************************************************************
     * GroupSubscription REST routes
     **************************************************************************/
    const GroupSubscriptionController = require('./controllers/GroupSubscriptionController')
    const groupSubscriptionController = new GroupSubscriptionController(core)

    router.get('/group/:groupId/subscription', rateLimit(core, 240), function(request, response, next) {
        groupSubscriptionController.getGroupSubscription(request, response).catch(function(error) {
            next(error)
        })
    })

    router.patch('/group/:groupId/subscription', rateLimit(core, 60), function(request, response, next) {
        groupSubscriptionController.patchGroupSubscription(request, response).catch(function(error) {
            next(error)
        })
    })

    /**************************************************************************
     * Link Preview REST Routes
     **************************************************************************/
    const LinkPreviewController = require('./controllers/LinkPreviewController')
    const linkPreviewController = new LinkPreviewController(core)

    router.post('/link-previews', rateLimit(core, 60), function(request, response, next) {
        linkPreviewController.postLinkPreviews(request, response).catch(function(error) {
            next(error)
        })
    })

    router.get('/link-preview/:id', rateLimit(core, 2400), function(request, response, next) {
        linkPreviewController.getLinkPreview(request, response).catch(function(error) {
            next(error)
        })
    })

    /**************************************************************************
     * News REST Routes
     *
     * The posts on the News page.  Anyone may read them, including people
     * without an account.  Only site admins may change them.
     **************************************************************************/
    const NewsController = require('./controllers/NewsController')
    const newsController = new NewsController(core)

    router.get('/news', rateLimit(core, 2400), function(request, response, next) {
        newsController.getNewsList(request, response).catch(function(error) {
            next(error)
        })
    })

    router.post('/news', rateLimit(core, 30), function(request, response, next) {
        newsController.postNews(request, response).catch(function(error) {
            next(error)
        })
    })

    router.get('/news/:slug', rateLimit(core, 2400), function(request, response, next) {
        newsController.getNews(request, response).catch(function(error) {
            next(error)
        })
    })

    router.patch('/news/:slug', rateLimit(core, 30), function(request, response, next) {
        newsController.patchNews(request, response).catch(function(error) {
            next(error)
        })
    })

    router.delete('/news/:slug', rateLimit(core, 30), function(request, response, next) {
        newsController.deleteNews(request, response).catch(function(error) {
            next(error)
        })
    })

    /**************************************************************************
     * Post REST Routes
     **************************************************************************/
    const PostController = require('./controllers/PostController')
    const postController = new PostController(core)

    router.get('/posts', rateLimit(core, 2400), function(request, response, next) {
        postController.getPosts(request, response).catch(function(error) {
            next(error)
        })
    })

    router.post('/posts', rateLimit(core, 60), function(request, response, next) {
        postController.postPosts(request, response).catch(function(error) {
            next(error)
        })
    })

    router.get('/post/:id', rateLimit(core, 2400), function(request, response, next) {
        postController.getPost(request, response).catch(function(error) {
            next(error)
        })
    })

    router.patch('/post/:id', rateLimit(core, 60), function(request, response, next) {
        postController.patchPost(request, response).catch(function(error) {
            next(error)
        })
    })

    router.delete('/post/:id', rateLimit(core, 60), function(request, response, next) {
        postController.deletePost(request, response).catch(function(error) {
            next(error)
        })
    })


    /**************************************************************************
     * PostReaction REST Routes
     **************************************************************************/

    const PostReactionController = require('./controllers/PostReactionController')
    const postReactionController = new PostReactionController(core)

    router.post('/post/:postId/reactions', rateLimit(core, 120), function(request, response, next) {
        postReactionController.postPostReactions(request, response).catch(function(error) {
            next(error)
        })
    })

    router.patch('/post/:postId/reaction', rateLimit(core, 120), function(request, response, next) {
        postReactionController.patchPostReaction(request, response).catch(function(error) {
            next(error)
        })
    })

    router.delete('/post/:postId/reaction', rateLimit(core, 120), function(request, response, next) {
        postReactionController.deletePostReaction(request, response).catch(function(error) {
            next(error)
        })
    })

    /**************************************************************************
     * PostComment REST Routes
     *
     * TODO There's an argument to be made that PostComment should be a top
     * level resource so that you can query for a post OR query for all
     * comments made by a user. User's may want to be able to view all of their
     * own comments for instance.  For a future date.
     **************************************************************************/
    const PostCommentController = require('./controllers/PostCommentController')
    const postCommentController = new PostCommentController(core)

    router.get('/post/:postId/comments', rateLimit(core, 4800), function(request, response, next) {
        postCommentController.getPostComments(request, response).catch(function(error) {
            next(error)
        })
    })

    router.post('/post/:postId/comments', rateLimit(core, 30), function(request, response, next) {
        postCommentController.postPostComments(request, response).catch(function(error) {
            next(error)
        })
    })

    router.get('/post/:postId/comment/:id', rateLimit(core, 4800), function(request, response, next) {
        postCommentController.getPostComment(request, response).catch(function(error) {
            next(error)
        })
    })

    router.patch('/post/:postId/comment/:id', rateLimit(core, 60), function(request, response, next) {
        postCommentController.patchPostComment(request, response).catch(function(error) {
            next(error)
        })
    })

    router.delete('/post/:postId/comment/:id', rateLimit(core, 30), function(request, response, next) {
        postCommentController.deletePostComment(request, response).catch(function(error) {
            next(error)
        })
    })

    /**************************************************************************
     * CommentReaction REST Routes
     **************************************************************************/
    const CommentReactionController = require('./controllers/CommentReactionController')
    const commentReactionController = new CommentReactionController(core)

    router.post('/post/:postId/comment/:commentId/reactions', rateLimit(core, 120), function(request, response, next) {
        commentReactionController.postCommentReactions(request, response).catch(function(error) {
            next(error)
        })
    })

    router.delete('/post/:postId/comment/:commentId/reaction', rateLimit(core, 120), function(request, response, next) {
        commentReactionController.deleteCommentReaction(request, response).catch(function(error) {
            next(error)
        })
    })

    /**************************************************************************
     * PostSubscription REST Routes
     **************************************************************************/
    const PostSubscriptionController = require('./controllers/PostSubscriptionController')
    const postSubscriptionController = new PostSubscriptionController(core)

    router.post('/post/:postId/subscriptions', rateLimit(core, 60), function(request, response, next) {
        postSubscriptionController.postPostSubscriptions(request, response).catch(function(error) {
            next(error)
        })
    })

    router.get('/post/:postId/subscription', rateLimit(core, 2400), function(request, response, next) {
        postSubscriptionController.getPostSubscription(request, response).catch(function(error) {
            next(error)
        })
    })

    router.delete('/post/:postId/subscription', rateLimit(core, 60), function(request, response, next) {
        postSubscriptionController.deletePostSubscription(request, response).catch(function(error) {
            next(error)
        })
    })

    /**************************************************************************
     *      Notification REST Routes
     *************************************************************************/
    const NotificationController = require('./controllers/NotificationController')
    const notificationController = new NotificationController(core)

    router.get('/notifications', rateLimit(core, 2400), function(request, response, next) {
        notificationController.getNotifications(request, response).catch(function(error) {
            next(error)
        })

    })

    router.patch('/notifications', rateLimit(core, 60), function(request, response, next) {
        notificationController.patchNotifications(request,response).catch(function(error) {
            next(error)
        })
    })

    router.patch('/notification/:id', rateLimit(core, 120), function(request, response, next) {
        notificationController.patchNotification(request, response).catch(function(error) {
            next(error)
        })
    })

    /******************************************************************************
     *          Authentication REST Routes
     ******************************************************************************/
    const AuthenticationController = require('./controllers/AuthenticationController')
    const authenticationController = new AuthenticationController(core)

    router.post('/authentication', rateLimit(core, 30), function(request, response, next) {
        authenticationController.postAuthentication(request, response).catch(function(error) {
            next(error)
        })
    })

    router.get('/authentication', rateLimit(core, 2400), function(request, response, next) {
        authenticationController.getAuthentication(request,response).catch(function(error) {
            next(error)
        })
    })

    router.patch('/authentication', rateLimit(core, 15), function(request, response, next) {
        authenticationController.patchAuthentication(request, response).catch(function(error) {
            next(error)
        })
    })

    router.delete('/authentication', rateLimit(core, 15), function(request, response, next) {
        authenticationController.deleteAuthentication(request, response).catch(function(error) {
            next(error)
        })
    })

    /**************************************************************************
     *      Device Tracking REST Routes
     **************************************************************************/
    const DeviceController = require('./controllers/DeviceController')
    const deviceController = new DeviceController(core)

    router.patch('/device', rateLimit(core, 120), function(request, response, next) {
        deviceController.patchDevice(request, response).catch(function(error) {
            next(error)
        })
    })

    /**************************************************************************
     *      Token Handling REST Routes
     * ************************************************************************/
    const TokenController = require('./controllers/TokenController')
    const tokenController = new TokenController(core)

    router.post('/tokens', rateLimit(core, 20), function(request, response, next) {
        tokenController.postToken(request, response).catch(function(error) {
            next(error)
        })
    })

    // PATCH /tokens breaks our standard pattern of PATCH /entity/:id because
    // we want to keep the token out of the URL.  Instead its submitted in the
    // request body. Because of this, it's a `tokens` endpoint rather than a
    // `token` endpoint to keep with the larger pattern.
    router.patch('/tokens', rateLimit(core, 20), function(request, response, next) {
        tokenController.patchTokens(request, response).catch(function(error) {
            next(error)
        })
    })
    /**************************************************************************
     *      Stats REST Routes
     * ************************************************************************/
    const StatsController = require('./controllers/admin/StatsController')
    const statsController = new StatsController(core)

    router.get('/admin/stats', rateLimit(core, 2400), function(request, response, next) {
        statsController.getStats(request, response).catch(function(error) {
            next(error)
        })
    })

    /**************************************************************************
     *      Moderation REST Routes
     * ************************************************************************/
    const SiteModerationController = require('./controllers/admin/SiteModerationController')
    const siteModerationController = new SiteModerationController(core)

    router.get('/admin/moderations', rateLimit(core, 4800), function(request, response, next) {
        siteModerationController.getSiteModerations(request, response).catch(function(error){
            next(error)
        })
    })

    router.post('/admin/moderations', rateLimit(core, 60), function(request, response, next) {
        siteModerationController.postSiteModerations(request, response).catch(function(error) {
            next(error)
        })
    })

    router.get('/admin/moderation/:id', rateLimit(core, 4800), function(request, response, next) {
        siteModerationController.getSiteModeration(request, response).catch(function(error) {
            next(error)
        })
    })

    router.patch('/admin/moderation/:id', rateLimit(core, 60), function(request, response, next) {
        siteModerationController.patchSiteModeration(request, response).catch(function(error) {
            next(error)
        })
    })

    router.delete('/admin/moderation/:id', rateLimit(core, 60), function(request, response, next) {
        siteModerationController.deleteSiteModeration(request, response).catch(function(error) {
            next(error)
        })
    })

    /**************************************************************************
     * Blocklist REST Routes
     **************************************************************************/
    const BlocklistController = require('./controllers/admin/BlocklistController')
    const blocklistController = new BlocklistController(core)

    router.get('/admin/blocklists', rateLimit(core, 2400), function(request, response, next) {
        blocklistController.getBlocklists(request, response).catch(function(error){
            next(error)
        })
    })

    router.post('/admin/blocklists', rateLimit(core, 60), function(request, response, next) {
        blocklistController.postBlocklists(request, response).catch(function(error) {
            next(error)
        })
    })

    router.get('/admin/blocklist/:id', rateLimit(core, 60), function(request, response, next) {
        blocklistController.getBlocklist(request, response).catch(function(error) {
            next(error)
        })
    })

    router.patch('/admin/blocklist/:id', rateLimit(core, 60), function(request, response, next) {
        blocklistController.patchBlocklist(request, response).catch(function(error) {
            next(error)
        })
    })

    router.delete('/admin/blocklist/:id', rateLimit(core, 60), function(request, response, next) {
        blocklistController.deleteBlocklist(request, response).catch(function(error) {
            next(error)
        })
    })

    /**************************************************************************
     *      Admin Post Comments View
     * ************************************************************************/
    const AdminPostCommentsController = require('./controllers/admin/AdminPostCommentsController')
    const adminPostCommentsController = new AdminPostCommentsController(core)

    router.get('/admin/user/:userId/post_comments', rateLimit(core, 60), function(request, response, next) {
        adminPostCommentsController.getPostComments(request, response).catch(function(error) {
            next(error)
        })
    })


    /**************************************************************************
     *      Integration Test Fixtures
     *
     * Local development and staging only, and only with a `test.secret` in
     * the configuration: anywhere else the controller isn't even loaded, so
     * in production these routes don't exist. The controller makes the same
     * checks itself. See TestController.
     *************************************************************************/
    const testEnvironment = core.config.environment === 'development' || core.config.environment === 'staging'
    if ( testEnvironment && ! core.config.test?.secret ) {
        core.logger.info(`Not loading the integration test fixture routes: the configuration has no test.secret.`)
    } else if ( testEnvironment ) {
        core.logger.info(`Loading the integration test fixture routes (${core.config.environment}).`)

        const TestController = require('./controllers/TestController')
        const testController = new TestController(core)

        router.post('/test/user', rateLimit(core, 60), function(request, response, next) {
            testController.postUser(request, response).catch(function(error) {
                next(error)
            })
        })

        router.delete('/test/user/:id', rateLimit(core, 60), function(request, response, next) {
            testController.deleteUser(request, response).catch(function(error) {
                next(error)
            })
        })
    }

    /**************************************************************************
     *      API 404
     *************************************************************************/
    router.all('*any', function(request, response) {
        response.status(404).send({
            error: {
                type: 'no-resource',
                message: `Request for a non-existent resource.`
            }
        })
    })

    return router
}


