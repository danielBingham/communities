const FeatureEvents = require('../../events/FeatureEvents')
const FeatureFlags = require('../../features')

describe('FeatureEvents', function() {

    // The core FeatureEvents keeps current, with fakes for what it uses.
    let core = null

    // The Feature event handler and reconnect handler it registered.
    let handleEvent = null
    let handleReconnect = null

    /**
     * The flags a load reads, by name, in the shape getEnabledFeatures()
     * returns.
     *
     * @param {string[]} names  The enabled features.
     */
    const enabled = function(...names) {
        return Object.fromEntries(names.map((name) => [ name, { name: name, status: 'enabled' } ]))
    }

    /**
     * A promise the test resolves or rejects itself, to control when a load
     * finishes.
     */
    const deferred = function() {
        const result = {}
        result.promise = new Promise((resolve, reject) => {
            result.resolve = resolve
            result.reject = reject
        })
        return result
    }

    /**
     * Let every pending promise callback run.
     */
    const flush = function() {
        return new Promise((resolve) => setImmediate(resolve))
    }

    /**
     * Make a FeatureEvents whose loads are answered by `load`.
     *
     * @param {function} load   Stands in for getEnabledFeatures().
     * @param {Object} [options]    Passed to the constructor.
     */
    const makeFeatureEvents = function(load, options) {
        const featureEvents = new FeatureEvents(core, options)
        featureEvents.featureService.getEnabledFeatures = jest.fn(load)
        return featureEvents
    }

    beforeEach(function() {
        core = {
            config: {},
            database: { query: jest.fn() },
            logger: { info: jest.fn(), warn: jest.fn(), error: jest.fn() },
            events: {
                registerHandler: jest.fn((entity, actions, handler) => { handleEvent = handler }),
                registerReconnectHandler: jest.fn((handler) => { handleReconnect = handler })
            },
            features: null
        }
    })

    afterEach(function() {
        jest.useRealTimers()
    })

    describe('constructor()', function() {
        it('Should register for Feature events and reconnections before anything loads', function() {
            const featureEvents = makeFeatureEvents(async () => enabled())

            expect(core.events.registerHandler).toHaveBeenCalledWith('Feature', [ 'enable', 'disable' ], expect.any(Function))
            expect(core.events.registerReconnectHandler).toHaveBeenCalledWith(expect.any(Function))
            expect(featureEvents.featureService.getEnabledFeatures).not.toHaveBeenCalled()
        })
    })

    describe('initialize()', function() {
        it('Should load the enabled flags onto the core', async function() {
            const featureEvents = makeFeatureEvents(async () => enabled('feat-1', 'feat-2'))

            await featureEvents.initialize()

            expect(core.features).toBeInstanceOf(FeatureFlags)
            expect(core.features.has('feat-1')).toBe(true)
            expect(core.features.has('feat-3')).toBeFalsy()
            expect(core.logger.info).toHaveBeenCalledWith(`Loaded the feature flags: 2 enabled.`)
        })

        it('Should reject, and not retry, when the flags can\'t be loaded', async function() {
            jest.useFakeTimers()
            const featureEvents = makeFeatureEvents(async () => { throw new Error('Connection refused.') })

            await expect(featureEvents.initialize()).rejects.toThrow('Connection refused.')

            expect(featureEvents.retryTimer).toBe(null)
        })
    })

    describe('handle()', function() {
        it('Should reload the flags when a feature is enabled or disabled', async function() {
            let flags = enabled('feat-1')
            const featureEvents = makeFeatureEvents(async () => flags)
            await featureEvents.initialize()

            flags = enabled('feat-1', 'feat-2')
            expect(handleEvent({ entity: 'Feature', action: 'enable', context: { name: 'feat-2' } })).toBe(true)
            await featureEvents.reload()
            expect(core.features.has('feat-2')).toBe(true)

            flags = enabled('feat-2')
            expect(handleEvent({ entity: 'Feature', action: 'disable', context: { name: 'feat-1' } })).toBe(true)
            await featureEvents.reload()
            expect(core.features.has('feat-1')).toBeFalsy()

            expect(core.logger.info).toHaveBeenCalledWith(`Reloaded the feature flags: feat-2 enabled.`)
            expect(core.logger.info).toHaveBeenCalledWith(`Reloaded the feature flags: feat-1 disabled.`)
        })

        it('Should leave other events alone', async function() {
            const featureEvents = makeFeatureEvents(async () => enabled())
            await featureEvents.initialize()

            // Events.unregisterConnection() sends this to every handler.
            expect(handleEvent({ action: 'unregister', context: { userId: 'u', connectionId: 'c' } })).toBe(false)

            expect(featureEvents.featureService.getEnabledFeatures).toHaveBeenCalledTimes(1)
        })
    })

    describe('Reconnection', function() {
        it('Should reload the flags when the events subscriber reconnects', async function() {
            let flags = enabled('feat-1')
            const featureEvents = makeFeatureEvents(async () => flags)
            await featureEvents.initialize()

            // Disabled while the subscriber was disconnected, so its event never arrived.
            flags = enabled()
            handleReconnect()
            await featureEvents.reload()

            expect(core.features.has('feat-1')).toBeFalsy()
        })
    })

    describe('reload()', function() {
        it('Should wait for a running load, then load again, and share that load between callers', async function() {
            const first = deferred()
            const second = deferred()
            const loads = [ first, second ]
            const featureEvents = makeFeatureEvents(() => loads.shift().promise)

            const running = featureEvents.reload()
            const queued = featureEvents.reload()
            const sharing = featureEvents.reload()

            expect(sharing).toBe(queued)
            expect(featureEvents.featureService.getEnabledFeatures).toHaveBeenCalledTimes(1)

            // The running load read the table before the change; the queued
            // one reads it after.
            first.resolve(enabled('feat-1'))
            await running
            await flush()
            expect(featureEvents.featureService.getEnabledFeatures).toHaveBeenCalledTimes(2)

            second.resolve(enabled('feat-1', 'feat-2'))
            await queued
            expect(core.features.has('feat-2')).toBe(true)
        })

        it('Should still load again after a running load fails', async function() {
            const first = deferred()
            const loads = [ first, { promise: Promise.resolve(enabled('feat-1')) } ]
            const featureEvents = makeFeatureEvents(() => loads.shift().promise)

            const running = featureEvents.reload()
            const queued = featureEvents.reload()

            first.reject(new Error('Connection terminated unexpectedly.'))
            await expect(running).rejects.toThrow('Connection terminated unexpectedly.')
            await queued

            expect(core.features.has('feat-1')).toBe(true)
        })
    })

    describe('refresh()', function() {
        it('Should log a failed reload rather than throw, and retry with backoff until one succeeds', async function() {
            jest.useFakeTimers()
            let failures = 3
            const featureEvents = makeFeatureEvents(async () => {
                if ( failures > 0 ) {
                    failures -= 1
                    throw new Error('Connection refused.')
                }
                return enabled('feat-1')
            }, { retryDelay: 100, maxRetryDelay: 250 })

            await expect(featureEvents.refresh('feat-1 was enabled')).resolves.toBe(undefined)
            expect(core.logger.error).toHaveBeenCalledWith(
                `Failed to reload the feature flags after feat-1 was enabled: `, expect.any(Error))
            expect(core.logger.info).toHaveBeenCalledWith(`Retrying the feature flag reload in 100 ms.`)

            await jest.advanceTimersByTimeAsync(100)
            expect(core.logger.info).toHaveBeenCalledWith(`Retrying the feature flag reload in 200 ms.`)

            await jest.advanceTimersByTimeAsync(200)
            expect(core.logger.info).toHaveBeenCalledWith(`Retrying the feature flag reload in 250 ms.`)

            await jest.advanceTimersByTimeAsync(250)
            expect(core.features.has('feat-1')).toBe(true)
            expect(featureEvents.retryTimer).toBe(null)
            expect(featureEvents.failures).toBe(0)
            expect(featureEvents.featureService.getEnabledFeatures).toHaveBeenCalledTimes(4)
        })

        it('Should keep one retry waiting however many reloads fail', async function() {
            jest.useFakeTimers()
            const featureEvents = makeFeatureEvents(async () => { throw new Error('Connection refused.') },
                { retryDelay: 100 })

            await featureEvents.refresh('feat-1 was enabled')
            await featureEvents.refresh('the events subscriber reconnected to Redis')

            expect(jest.getTimerCount()).toBe(1)
        })

        it('Should drop a waiting retry once another reload succeeds', async function() {
            jest.useFakeTimers()
            let fail = true
            const featureEvents = makeFeatureEvents(async () => {
                if ( fail ) {
                    throw new Error('Connection refused.')
                }
                return enabled()
            }, { retryDelay: 100 })

            await featureEvents.refresh('feat-1 was enabled')
            expect(jest.getTimerCount()).toBe(1)

            fail = false
            await featureEvents.refresh('feat-2 was enabled')

            expect(jest.getTimerCount()).toBe(0)
        })
    })

    describe('shutdown()', function() {
        it('Should cancel a waiting retry, and ignore events after it', async function() {
            jest.useFakeTimers()
            const featureEvents = makeFeatureEvents(async () => { throw new Error('Connection refused.') },
                { retryDelay: 100 })
            await featureEvents.refresh('feat-1 was enabled')

            featureEvents.shutdown()
            handleReconnect()
            await jest.advanceTimersByTimeAsync(1000)

            expect(jest.getTimerCount()).toBe(0)
            expect(featureEvents.featureService.getEnabledFeatures).toHaveBeenCalledTimes(1)
        })
    })
})
