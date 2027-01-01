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

exports.BlocklistDAO = require('./daos/BlocklistDAO')
exports.CommentReactionDAO = require('./daos/CommentReactionDAO')
exports.FeatureDAO = require('./daos/FeatureDAO')
exports.FileDAO = require('./daos/FileDAO')
exports.GroupDAO = require('./daos/GroupDAO')
exports.GroupMemberDAO = require('./daos/GroupMemberDAO')
exports.GroupModerationDAO = require('./daos/GroupModerationDAO')
exports.GroupModerationEventDAO = require('./daos/GroupModerationEventDAO')
exports.GroupSubscriptionDAO = require('./daos/GroupSubscriptionDAO')
exports.NotificationDAO = require('./daos/NotificationDAO')
exports.LinkPreviewDAO = require('./daos/LinkPreviewDAO')
exports.PermissionDAO = require('./daos/PermissionDAO')
exports.PostDAO = require('./daos/PostDAO')
exports.PostCommentDAO = require('./daos/PostCommentDAO')
exports.PostReactionDAO = require('./daos/PostReactionDAO')
exports.PostSubscriptionDAO = require('./daos/PostSubscriptionDAO')
exports.SiteModerationDAO = require('./daos/SiteModerationDAO')
exports.SiteModerationEventDAO = require('./daos/SiteModerationEventDAO')
exports.StripeCustomerDAO = require('./daos/StripeCustomerDAO')
exports.TokenDAO = require('./daos/TokenDAO')
exports.UserActivityDAO = require('./daos/UserActivityDAO')
exports.UserDAO = require('./daos/UserDAO')
exports.UserRelationshipDAO = require('./daos/UserRelationshipDAO')

exports.DAOError = require('./errors/DAOError')
exports.ProcessError = require('./errors/ProcessError')
exports.ServiceError = require('./errors/ServiceError')
exports.UserErrors = require('./errors/UserErrors')

exports.AuthenticationEvents = require('./events/AuthenticationEvents')
exports.JobEvents = require('./events/JobEvents')
exports.NotificationEvents = require('./events/NotificationEvents')
exports.FeatureEvents = require('./events/FeatureEvents')

exports.AuthenticationService = require('./services/AuthenticationService')
exports.ContributionService = require('./services/ContributionService')
exports.EmailService = require('./services/EmailService')
exports.EncryptionService = require('./services/EncryptionService')
exports.FeatureService = require('./services/FeatureService')
exports.FileService = require('./services/FileService')
exports.GroupService = require('./services/GroupService')
exports.GroupMemberService = require('./services/GroupMemberService')
exports.ImageService = require('./services/files/ImageService')
exports.LinkPreviewService = require('./services/LinkPreviewService')
exports.LocalFileService = require('./services/files/LocalFileService')
exports.NotificationService = require('./services/NotificationService')
exports.MultifactorAuthenticationService = require('./services/MultifactorAuthenticationService')
exports.MutualsService = require('./services/MutualsService')
exports.NewsService = require('./services/NewsService')
exports.PageMetadataService = require('./services/PageMetadataService')
exports.PermissionService = require('./services/PermissionService')
exports.SessionService = require('./services/SessionService')
exports.StripeService = require('./services/StripeService')
exports.TokenService = require('./services/TokenService')
exports.UserActivityTracker = require('./services/UserActivityTracker')
exports.UserService = require('./services/UserService')
exports.ValidationService = require('./services/ValidationService')
exports.UserRelationshipService = require('./services/UserRelationshipService')
exports.WebSocketService = require('./services/WebSocketService')
exports.VideoService = require('./services/files/VideoService')

exports.FilesystemStorage = require('./services/storage/FilesystemStorage')
exports.S3Storage = require('./services/storage/S3Storage')
exports.createStorage = require('./services/storage').createStorage

exports.NotificationWorker = require('./services/notification/NotificationWorker')

exports.Limiter = require('./lib/Limiter')
exports.Logger = require('./logger')
exports.FeatureFlags = require('./features')
exports.Core = require('./core')
exports.Config = require('./config')
exports.ConfigError = require('./config').ConfigError

exports.DatabaseFixtures = require('./test/fixtures/database')
exports.EntityFixtures = require('./test/fixtures/entities')
