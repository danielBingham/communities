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
const { stringCleaner, cleanUuid } = require('../cleaning/types')
const { StringValidator, UUIDValidator } = require('../validation/types')

const Schema = require('./Schema')

/**
 * A user's monthly contribution: a Stripe subscription, read live from
 * Stripe and never stored by us.
 *
 *  {
 *      id: 'sub_…',
 *      userId: '<uuid>',
 *      status: 'active' | 'trialing' | 'past_due' | 'unpaid' | 'canceled',
 *      amount: 10,                         // dollars per month
 *      currency: 'usd',
 *      nextPaymentDate: '<ISO 8601>' | null,
 *      startedDate: '<ISO 8601>' | null,
 *      canceledDate: '<ISO 8601>' | null
 *  }
 *
 * Users never create or edit Contributions directly, so this schema only
 * covers what the API accepts from them: the subscription id in the route,
 * and the Checkout Session id they're linking.
 */
module.exports = class ContributionSchema extends Schema {

    /**
     * Stripe ids are a prefix, an underscore, and letters, digits and
     * underscores.  Stripe says they can be up to 255 characters.
     */
    static MAX_ID_LENGTH = 255

    constructor() {
        super()

        this.properties = {
            id: {
                clean: (value) => { return stringCleaner(value) },
                validate: (value, existing, action) => {
                    const validator = new StringValidator('id', value, existing, action)
                    const errors = validator
                        .mustNotBeNull()
                        .mustBeString()
                        .mustBeShorterThan(ContributionSchema.MAX_ID_LENGTH + 1)
                        .mustMatch(/^sub_[A-Za-z0-9_]+$/, 'Must be a Stripe subscription id.')
                        .getErrors()
                    return errors
                }
            },
            userId: {
                clean: (value) => { return cleanUuid(value) },
                validate: (value, existing, action) => {
                    const validator = new UUIDValidator('userId', value, existing, action)
                    const errors = validator
                        .mustNotBeNull()
                        .mustBeUUID()
                        .getErrors()
                    return errors
                }
            },
            checkoutSessionId: {
                clean: (value) => { return stringCleaner(value) },
                validate: (value, existing, action) => {
                    const validator = new StringValidator('checkoutSessionId', value, existing, action)
                    const errors = validator
                        .isRequiredToCreate()
                        .mustNotBeNull()
                        .mustBeString()
                        .mustBeShorterThan(ContributionSchema.MAX_ID_LENGTH + 1)
                        .mustMatch(/^cs_[A-Za-z0-9_]+$/, 'Must be a Stripe Checkout Session id.')
                        .getErrors()
                    return errors
                }
            }
        }
    }
}
