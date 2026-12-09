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

const { util } = require('@communities/shared')

const ServiceError = require('../../errors/ServiceError')

/**
 * Permissions for Contributions: a user's Stripe subscriptions.
 *
 * Contributions are private to the user who makes them. Nobody else can see
 * or change them, site admins included: they're payment details, and admins
 * have Stripe's Dashboard. (When an admin deletes a user, the server cancels
 * that user's contributions itself, without a permission check.)
 *
 * The context is `{ userId }`: the user whose contributions are being
 * queried or changed.
 */
module.exports = class ContributionPermissions {

    constructor(core, permissionService) {
        this.core = core

        this.permissionService = permissionService
    }

    /**
     * Make sure the context has a `userId`.
     *
     * @param {Object} context The permission context.
     *
     * @throws {ServiceError} 'missing-context' when it doesn't.
     */
    ensureContext(context) {
        if ( ! util.objectHas(context, 'userId') || ! context.userId ) {
            throw new ServiceError('missing-context', `'userId' missing from context.`)
        }
    }

    /**
     * Users can list their own contributions.
     *
     * @return {Promise<boolean>}
     */
    async canQueryContribution(user, context) {
        this.ensureContext(context)
        return context.userId === user.id
    }

    /**
     * Users can view their own contributions.
     *
     * @return {Promise<boolean>}
     */
    async canViewContribution(user, context) {
        this.ensureContext(context)
        return context.userId === user.id
    }

    /**
     * Users can link their own checkouts to their account. The contribution
     * itself is created on Stripe, through a Payment Link.
     *
     * @return {Promise<boolean>}
     */
    async canCreateContribution(user, context) {
        this.ensureContext(context)
        return context.userId === user.id
    }

    /**
     * Users can change the amount of their own contributions.
     *
     * @return {Promise<boolean>}
     */
    async canUpdateContribution(user, context) {
        this.ensureContext(context)
        return context.userId === user.id
    }

    /**
     * Users can cancel their own contributions.
     *
     * @return {Promise<boolean>}
     */
    async canDeleteContribution(user, context) {
        this.ensureContext(context)
        return context.userId === user.id
    }
}
