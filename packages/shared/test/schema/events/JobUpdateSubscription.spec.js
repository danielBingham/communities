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

const { schema } = require('../../../')

describe('JobUpdateSubscriptionSchema', function() {

    /**
     * Clean and validate a context, as the server does.
     *
     * @param {Object} overrides Properties to change from a valid context.
     *
     * @returns {Object} `{ context, types }`: the cleaned context, and the types
     *  of its errors.
     */
    const check = function(overrides) {
        const jobSchema = new schema.JobUpdateSubscriptionSchema()
        const context = jobSchema.clean({ action: 'update', queue: 'resize-image', jobId: 7, ...overrides })
        return { context: context, types: jobSchema.validate(context).all.map((error) => error.type) }
    }

    it('Should accept a Job id as a number, or as a string of digits', function() {
        for(const jobId of [ 7, '7' ]) {
            expect(check({ jobId: jobId })).toEqual({
                context: { action: 'update', queue: 'resize-image', jobId: 7 },
                types: []
            })
        }
    })

    it('Should accept every queue clients watch, and no others', function() {
        expect(check({ queue: 'process-video' }).types).toEqual([])
        for(const queue of [ 'send-notifications', 'constructor', '__proto__', '', null, undefined, [ 'resize-image' ] ]) {
            expect(check({ queue: queue }).types).not.toEqual([])
        }
    })

    it("Should reject anything that isn't exactly a Job id, rather than rounding or parsing it", function() {
        const invalid = [ '7abc', '7.5', ' 7', '', '0', '-1', '1e3', '__proto__', 7.5, 0, -1, 1e300, NaN, Infinity,
            '99999999999999999999', true, null, undefined, {}, [ 7 ] ]
        for(const jobId of invalid) {
            expect(check({ jobId: jobId }).types).not.toEqual([])
        }
    })

    it('Should reject any action but update', function() {
        for(const action of [ 'create', 'constructor', '__proto__', null, undefined, {} ]) {
            expect(check({ action: action }).types).not.toEqual([])
        }
    })
})
