const FeatureService = require('../../services/FeatureService')
const ServiceError = require('../../errors/ServiceError')

describe('FeatureService', function() {

    const NAME = 'feat-292-mau-tracking'

    let core = null
    let service = null

    /**
     * Make the service see NAME with `status`, and record the statuses it
     * saves instead of saving them.
     *
     * @param {string} status   The feature's current status.
     */
    const withStatus = function(status) {
        jest.spyOn(service, 'getFeature').mockResolvedValue({ name: NAME, status: status })
        jest.spyOn(service, 'updateFeatureStatus').mockResolvedValue(undefined)
    }

    beforeEach(function() {
        core = {
            config: {},
            database: { query: jest.fn() },
            logger: { info: jest.fn(), warn: jest.fn(), error: jest.fn() },
            events: { trigger: jest.fn().mockResolvedValue(undefined) },
            featureEvents: { refresh: jest.fn().mockResolvedValue(undefined) }
        }
        service = new FeatureService(core)
    })

    describe('enable()', function() {
        for (const status of [ 'migrated', 'disabled' ]) {
            it(`Should enable a ${status} feature, tell the other instances, and reload this one's flags`, async function() {
                withStatus(status)

                await service.enable(NAME)

                expect(service.updateFeatureStatus).toHaveBeenCalledWith(NAME, 'enabled')
                expect(core.events.trigger).toHaveBeenCalledWith(null, 'Feature', 'enable', { name: NAME })
                expect(core.featureEvents.refresh).toHaveBeenCalledTimes(1)
            })
        }

        for (const status of [ 'created', 'initialized', 'enabled', 'rolled-back', 'uninitialized', 'migrating' ]) {
            it(`Should refuse to enable a feature that's ${status}`, async function() {
                withStatus(status)

                await expect(service.enable(NAME)).rejects.toThrow(ServiceError)

                expect(service.updateFeatureStatus).not.toHaveBeenCalled()
                expect(core.events.trigger).not.toHaveBeenCalled()
            })
        }

        it('Should still succeed, and reload this instance, when the event can\'t be published', async function() {
            withStatus('migrated')
            core.events.trigger.mockRejectedValue(new Error('The client is closed'))

            await expect(service.enable(NAME)).resolves.toBe(undefined)

            expect(service.updateFeatureStatus).toHaveBeenCalledWith(NAME, 'enabled')
            expect(core.logger.error).toHaveBeenCalledWith(expect.stringContaining(`Failed to publish Feature(${NAME}):enable.`),
                expect.any(Error))
            expect(core.featureEvents.refresh).toHaveBeenCalledTimes(1)
        })

        it('Should reload this instance\'s flags after publishing', async function() {
            withStatus('migrated')
            const order = []
            core.events.trigger.mockImplementation(async () => { order.push('publish') })
            core.featureEvents.refresh.mockImplementation(async () => { order.push('reload') })

            await service.enable(NAME)

            expect(order).toEqual([ 'publish', 'reload' ])
        })
    })

    describe('disable()', function() {
        it('Should disable an enabled feature, tell the other instances, and reload this one\'s flags', async function() {
            withStatus('enabled')

            await service.disable(NAME)

            expect(service.updateFeatureStatus).toHaveBeenCalledWith(NAME, 'disabled')
            expect(core.events.trigger).toHaveBeenCalledWith(null, 'Feature', 'disable', { name: NAME })
            expect(core.featureEvents.refresh).toHaveBeenCalledTimes(1)
        })

        for (const status of [ 'migrated', 'disabled', 'rolled-back' ]) {
            it(`Should refuse to disable a feature that's ${status}`, async function() {
                withStatus(status)

                await expect(service.disable(NAME)).rejects.toThrow(ServiceError)

                expect(service.updateFeatureStatus).not.toHaveBeenCalled()
                expect(core.events.trigger).not.toHaveBeenCalled()
            })
        }
    })

    describe('rollback()', function() {
        it('Should refuse to roll back an enabled feature, which has to be disabled first', async function() {
            withStatus('enabled')

            await expect(service.rollback(NAME)).rejects.toThrow('Attempt to roll back a feature that is not disabled or migrated.')

            expect(service.updateFeatureStatus).not.toHaveBeenCalled()
        })
    })

    describe('uninitialize()', function() {
        it('Should refuse to uninitialize a feature that isn\'t rolled back or initialized', async function() {
            withStatus('migrated')

            await expect(service.uninitialize(NAME)).rejects.toThrow(
                'Attempt to uninitialize a feature that is not rolled back or initialized.')

            expect(service.updateFeatureStatus).not.toHaveBeenCalled()
        })
    })
})
