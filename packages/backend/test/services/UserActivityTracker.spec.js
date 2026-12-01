const UserActivityTracker = require('../../services/UserActivityTracker')

describe('UserActivityTracker', function() {

    const THROTTLE_MS = UserActivityTracker.THROTTLE_SECONDS * 1000

    // A DAO whose methods the tests answer, and a clock they move.
    let dao = null
    let clock = null

    /**
     * Make a tracker for User(user-1) on `platform`, using the test's DAO and
     * clock.
     *
     * @param {string} [platform='ios'] The session's platform.
     *
     * @returns {UserActivityTracker}
     */
    const makeTracker = function(platform = 'ios') {
        return new UserActivityTracker({}, 'user-1', platform, { dao: dao, now: () => clock })
    }

    beforeEach(function() {
        clock = 1000000
        dao = {
            recordConnection: jest.fn().mockResolvedValue('2026-12-01'),
            touchUser: jest.fn().mockResolvedValue({ day: '2026-12-01', touched: true }),
            recordActiveDay: jest.fn().mockResolvedValue(undefined)
        }
    })

    describe('constructor()', function() {
        it('Should keep the session platforms', function() {
            for(const platform of [ 'web', 'ios', 'android', 'test' ]) {
                expect(makeTracker(platform).platform).toBe(platform)
            }
        })

        it('Should record anything else as web, the session default', function() {
            expect(makeTracker(null).platform).toBe('web')
            expect(makeTracker('windows').platform).toBe('web')
        })
    })

    describe('connect()', function() {
        it('Should record the connection, with the platform and the throttle', async function() {
            const tracker = makeTracker()

            await tracker.connect()

            expect(dao.recordConnection).toHaveBeenCalledTimes(1)
            expect(dao.recordConnection).toHaveBeenCalledWith('user-1', 'ios', UserActivityTracker.THROTTLE_SECONDS)
            expect(tracker.lastDay).toBe('2026-12-01')
        })
    })

    describe('ping()', function() {
        it('Should not touch the database within the throttle window after connecting', async function() {
            const tracker = makeTracker()
            await tracker.connect()

            for(const elapsed of [ 30000, 60000, 120000, THROTTLE_MS - 1 ]) {
                clock = 1000000 + elapsed
                expect(await tracker.ping()).toBe(false)
            }

            expect(dao.touchUser).not.toHaveBeenCalled()
            expect(dao.recordActiveDay).not.toHaveBeenCalled()
        })

        it('Should touch the user once the window has passed, and not record the same day again', async function() {
            const tracker = makeTracker()
            await tracker.connect()

            clock = 1000000 + THROTTLE_MS
            expect(await tracker.ping()).toBe(true)

            expect(dao.touchUser).toHaveBeenCalledTimes(1)
            expect(dao.touchUser).toHaveBeenCalledWith('user-1', UserActivityTracker.THROTTLE_SECONDS)
            expect(dao.recordActiveDay).not.toHaveBeenCalled()
        })

        it('Should restart the window from each write', async function() {
            const tracker = makeTracker()
            await tracker.connect()

            clock = 1000000 + THROTTLE_MS
            await tracker.ping()

            clock = 1000000 + THROTTLE_MS + 30000
            expect(await tracker.ping()).toBe(false)

            clock = 1000000 + 2 * THROTTLE_MS
            expect(await tracker.ping()).toBe(true)

            expect(dao.touchUser).toHaveBeenCalledTimes(2)
        })

        it('Should record the new day, once, when the day changes', async function() {
            const tracker = makeTracker()
            await tracker.connect()

            dao.touchUser.mockResolvedValue({ day: '2026-12-02', touched: true })

            clock = 1000000 + THROTTLE_MS
            await tracker.ping()

            expect(dao.recordActiveDay).toHaveBeenCalledTimes(1)
            expect(dao.recordActiveDay).toHaveBeenCalledWith('user-1', 'ios', '2026-12-02')
            expect(tracker.lastDay).toBe('2026-12-02')

            clock = 1000000 + 2 * THROTTLE_MS
            await tracker.ping()

            expect(dao.recordActiveDay).toHaveBeenCalledTimes(1)
        })

        it(`Should record the new day for its own platform when another connection won the update`, async function() {
            const tracker = makeTracker('android')
            await tracker.connect()

            dao.touchUser.mockResolvedValue({ day: '2026-12-02', touched: false })

            clock = 1000000 + THROTTLE_MS
            await tracker.ping()

            expect(dao.recordActiveDay).toHaveBeenCalledWith('user-1', 'android', '2026-12-02')
        })

        it('Should record the day on the first ping when it never connected, as when the flag is turned on mid-connection', async function() {
            const tracker = makeTracker()

            expect(await tracker.ping()).toBe(true)

            expect(dao.touchUser).toHaveBeenCalledTimes(1)
            expect(dao.recordActiveDay).toHaveBeenCalledWith('user-1', 'ios', '2026-12-01')
        })

        it('Should wait out the window after a failed write before trying again', async function() {
            const tracker = makeTracker()
            await tracker.connect()

            dao.touchUser.mockRejectedValueOnce(new Error('Database down.'))

            clock = 1000000 + THROTTLE_MS
            await expect(tracker.ping()).rejects.toThrow('Database down.')

            clock = 1000000 + THROTTLE_MS + 30000
            expect(await tracker.ping()).toBe(false)

            clock = 1000000 + 2 * THROTTLE_MS
            expect(await tracker.ping()).toBe(true)
            expect(dao.touchUser).toHaveBeenCalledTimes(2)
        })

        it('Should try to record the day again after failing to', async function() {
            const tracker = makeTracker()
            await tracker.connect()

            dao.touchUser.mockResolvedValue({ day: '2026-12-02', touched: true })
            dao.recordActiveDay.mockRejectedValueOnce(new Error('Database down.'))

            clock = 1000000 + THROTTLE_MS
            await expect(tracker.ping()).rejects.toThrow('Database down.')
            expect(tracker.lastDay).toBe('2026-12-01')

            clock = 1000000 + 2 * THROTTLE_MS
            await tracker.ping()

            expect(dao.recordActiveDay).toHaveBeenCalledTimes(2)
            expect(tracker.lastDay).toBe('2026-12-02')
        })

        it('Should record the day on the first ping after a failed connection', async function() {
            const tracker = makeTracker()

            dao.recordConnection.mockRejectedValueOnce(new Error('Database down.'))
            await expect(tracker.connect()).rejects.toThrow('Database down.')

            clock = 1000000 + THROTTLE_MS
            await tracker.ping()

            expect(dao.recordActiveDay).toHaveBeenCalledWith('user-1', 'ios', '2026-12-01')
        })
    })
})
