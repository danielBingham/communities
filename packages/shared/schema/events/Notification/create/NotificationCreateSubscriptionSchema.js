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

const { stringCleaner } = require('../../../../cleaning/types')
const { StringValidator } = require('../../../../validation/types')

const Schema = require('../../../Schema')

/**
 * Schema for the Notification:create:subscribe event, which doesn't have any
 * properties other than the action.
 */
module.exports = class NotificationCreateSubscriptionSchema extends Schema {
    constructor() {
        super()

        this.properties = {
            action: {
                clean: (value) => { return stringCleaner(value) },
                validate: (value, existing, action) => {
                    const validator = new StringValidator('action', value, existing, action)
                    const errors = validator
                        .isRequiredToCreate()
                        .mustNotBeNull()
                        .mustBeString()
                        .mustBeOneOf([ 'create' ])
                        .getErrors()
                    return errors
                }
            }
        }
    }
}
