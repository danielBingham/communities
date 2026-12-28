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


const { stringCleaner, intCleaner } = require('../../../../cleaning/types')
const { StringValidator, NumberValidator } = require('../../../../validation/types')

const Schema = require('../../../Schema')

/**
 * A user's reaction to a PostComment.
 *
 *  {
 *      id: '<uuid>',
 *      postId: '<id of the Post the comment is on>',
 *      commentId: '<id of the PostComment>',
 *      userId: '<id of the reacting User>',
 *      reaction: 'like',
 *      createdDate: '<timestamp>',
 *      updatedDate: '<timestamp>'
 *  }
 */
module.exports = class JobUpdateSubscriptionSchema extends Schema {

    static QUEUES = [ 'process-video', 'resize-image' ]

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
                        .mustBeOneOf([ 'update' ])
                        .getErrors()
                    return errors
                }
            },
            jobId: {
                clean: (value) => { return intCleaner(value) },
                validate: (value, existing, action) => {
                    const validator = new NumberValidator('jobId', value, existing, action)
                    const errors = validator
                        .isRequiredToCreate()
                        .mustNotBeNull()
                        .mustBeNumber()
                        .mustNotBeNaN()
                        .mustBeInteger()
                        .getErrors()
                    return errors
                }
            },
            queue: {
                clean: (value) => { return stringCleaner(value) },
                validate: (value, existing, action) => {
                    const validator = new StringValidator('queue', value, existing, action)
                    const errors = validator
                        .isRequiredToCreate()
                        .mustNotBeNull()
                        .mustBeString()
                        .mustBeOneOf(JobUpdateSubscriptionSchema.QUEUES)
                        .getErrors()
                    return errors
                }
            },
        }
    }
}
