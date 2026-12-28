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
const { StringValidator, NumberValidator } = require('../../../../validation/types')

const Schema = require('../../../Schema')

/**
 * The context of a subscription to a Job's updates, for subscribing and
 * unsubscribing.
 *
 *  {
 *      action: 'update',
 *      queue: '<name of the Bull queue the Job is in>',
 *      jobId: <Bull's id for the Job, a number counting up from 1>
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
                // Bull gives ids as strings of digits.  Convert only those,
                // and leave anything else for validate() to reject:
                // intCleaner() would turn '7abc' and 7.5 into 7, which is
                // someone else's Job.
                clean: (value) => {
                    return typeof value === 'string' && /^[1-9][0-9]*$/.test(value) ? Number(value) : value
                },
                validate: (value, existing, action) => {
                    const validator = new NumberValidator('jobId', value, existing, action)
                    const errors = validator
                        .isRequiredToCreate()
                        .mustNotBeNull()
                        .mustBeNumber()
                        .mustNotBeNaN()
                        .mustBeInteger()
                        .mustBeGreaterThan(0)
                        .mustBeLessThanOrEqualTo(Number.MAX_SAFE_INTEGER)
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
