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

const { EventEmitter } = require('node:events')

const JobEvents = require('../../events/JobEvents')

const USER = 'a-user'
const CONNECTION = 'a-connection'

describe('JobEvents', function() {

    let core = null
    let handler = null
    let jobs = null

    beforeEach(function() {
        // The jobs in the queue, by id.
        jobs = {}

        const createQueue = function() {
            const queue = new EventEmitter()
            queue.getJob = jest.fn(async (id) => jobs[id] ?? null)
            return queue
        }

        const subscriptions = { update: {} }
        core = {
            logger: { error: jest.fn() },
            queues: {
                'process-video': createQueue(),
                'resize-image': createQueue(),
                'send-notifications': createQueue()
            },
            events: {
                registerHandler: function(entity, actions, registered) {
                    handler = registered
                },
                getSubscriptions: (entity, action) => action ? subscriptions[action] : subscriptions,
                sendEventToUserConnection: jest.fn(),
                trigger: jest.fn()
            }
        }

        new JobEvents(core)
    })

    /**
     * Send the handler an event about a job from USER's connection, and wait
     * for what it does about it.
     *
     * @param {string} action   'subscribe' or 'unsubscribe'.
     * @param {Object} context  `{ queue, jobId }`
     *
     * @returns {Promise<void>}
     */
    const send = async function(action, context) {
        handler({ action: action, context: { action: 'update', userId: USER, connectionId: CONNECTION, ...context } })
        await new Promise((resolve) => setImmediate(resolve))
    }

    describe('Subscribing to a job', function() {

        it('Should send the job as it is now, in case it has already finished', async function() {
            jobs[7] = { id: 7, attemptsMade: 3, data: { session: { user: { id: USER } } } }

            await send('subscribe', { queue: 'resize-image', jobId: 7 })

            expect(core.events.sendEventToUserConnection).toHaveBeenCalledTimes(1)
            expect(core.events.sendEventToUserConnection).toHaveBeenCalledWith(USER, CONNECTION, {
                entity: 'Job',
                action: 'update',
                context: { type: 'current', queue: 'resize-image', jobId: 7, entity: jobs[7] }
            })
        })

        it(`Should not send someone else's job`, async function() {
            jobs[7] = { id: 7, data: { session: { user: { id: 'another-user' } } } }

            await send('subscribe', { queue: 'resize-image', jobId: 7 })

            expect(core.events.sendEventToUserConnection).not.toHaveBeenCalled()
        })

        it(`Should not send a job that isn't anyone's`, async function() {
            jobs[7] = { id: 7, data: {} }

            await send('subscribe', { queue: 'resize-image', jobId: 7 })

            expect(core.events.sendEventToUserConnection).not.toHaveBeenCalled()
        })

        it(`Should send nothing for a job or a queue that doesn't exist`, async function() {
            await send('subscribe', { queue: 'resize-image', jobId: 8 })
            await send('subscribe', { queue: 'no-such-queue', jobId: 7 })
            await send('subscribe', { queue: 'constructor', jobId: 7 })
            await send('subscribe', { queue: 'resize-image' })

            expect(core.events.sendEventToUserConnection).not.toHaveBeenCalled()
            expect(core.logger.error).not.toHaveBeenCalled()
        })

        it('Should send nothing to a connection that has unsubscribed since', async function() {
            jobs[7] = { id: 7, data: { session: { user: { id: USER } } } }

            const subscribed = send('subscribe', { queue: 'resize-image', jobId: 7 })
            const unsubscribed = send('unsubscribe', { queue: 'resize-image', jobId: 7 })
            await Promise.all([ subscribed, unsubscribed ])

            expect(core.events.sendEventToUserConnection).not.toHaveBeenCalled()
        })

        it(`Should log it, and not throw, when it can't get the job`, async function() {
            core.queues['resize-image'].getJob.mockRejectedValue(new Error('No Redis.'))

            await send('subscribe', { queue: 'resize-image', jobId: 7 })

            expect(core.logger.error).toHaveBeenCalledTimes(1)
        })
    })
})
