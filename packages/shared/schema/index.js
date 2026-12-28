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

const CommentReactionSchema = require('./CommentReaction')
const ContributionSchema = require('./Contribution')
const DeviceSchema = require('./Device')
const FileSchema = require('./File')
const GroupSchema = require('./Group')
const GroupSubscriptionSchema = require('./GroupSubscription')
const LogSchema = require('./Log')
const NewsSchema = require('./News')
const NotificationSchema = require('./Notification')
const SiteModerationSchema = require('./SiteModeration')

const JobUpdateSubscriptionSchema = require('./events/Job/update/JobUpdateSubscriptionSchema')
const NotificationCreateSubscriptionSchema = require('./events/Notification/create/NotificationCreateSubscriptionSchema')

module.exports = {
    CommentReactionSchema: CommentReactionSchema,
    ContributionSchema: ContributionSchema,
    DeviceSchema: DeviceSchema,
    FileSchema: FileSchema,
    GroupSchema: GroupSchema,
    GroupSubscriptionSchema: GroupSubscriptionSchema,
    LogSchema: LogSchema,
    NewsSchema: NewsSchema,
    NotificationSchema: NotificationSchema,
    SiteModerationSchema: SiteModerationSchema,
    JobUpdateSubscriptionSchema: JobUpdateSubscriptionSchema,
    NotificationCreateSubscriptionSchema: NotificationCreateSubscriptionSchema
}
