const Limiter = require('../lib/Limiter')

const FakeRedis = require('./fixtures/FakeRedis')

const KEY = 'a-limit'
const LIMIT = 3
const PERIOD = 60 * 1000

describe('Limiter', function() {

    let redis = null
    let limiter = null

    beforeEach(function() {
        jest.useFakeTimers()
        redis = new FakeRedis()
        limiter = new Limiter({ redis: redis })
    })

    afterEach(function() {
        jest.useRealTimers()
    })

    /**
     * Try to take `count` entries, one after another.
     *
     * @param {number} count
     *
     * @returns {Promise<number>} How many there were to take.
     */
    const takeMany = async function(count) {
        let taken = 0
        for (let attempt = 0; attempt < count; attempt++) {
            if ( await limiter.take(KEY, LIMIT, PERIOD) !== null ) {
                taken += 1
            }
        }
        return taken
    }

    it('Should give as many entries as the limit, and no more', async function() {
        expect(await takeMany(LIMIT + 5)).toBe(LIMIT)
    })

    it('Should count entries taken at the same time', async function() {
        const entries = await Promise.all(Array.from({ length: 50 }, () => limiter.take(KEY, LIMIT, PERIOD)))
        expect(entries.filter((entry) => entry !== null)).toHaveLength(LIMIT)
    })

    it('Should count each key separately', async function() {
        expect(await takeMany(LIMIT + 1)).toBe(LIMIT)
        expect(await limiter.take('another-limit', LIMIT, PERIOD)).not.toBeNull()
    })

    it('Should stop counting each entry a period after it was taken', async function() {
        expect(await takeMany(1)).toBe(1)
        jest.advanceTimersByTime(PERIOD / 2)
        expect(await takeMany(LIMIT)).toBe(LIMIT - 1)

        // The first has stopped counting, and the rest haven't.
        jest.advanceTimersByTime(PERIOD / 2)
        expect(await takeMany(LIMIT)).toBe(1)
    })

    it(`Should not count refusals, however many there are`, async function() {
        expect(await takeMany(LIMIT)).toBe(LIMIT)

        jest.advanceTimersByTime(PERIOD - 1)
        expect(await takeMany(50)).toBe(0)
        expect(redis.sets.get(KEY)).toHaveLength(LIMIT)

        jest.advanceTimersByTime(1)
        expect(await takeMany(LIMIT + 1)).toBe(LIMIT)
    })

    it('Should say whether the limit has been reached, without counting', async function() {
        expect(await limiter.isReached(KEY, LIMIT, PERIOD)).toBe(false)
        await takeMany(LIMIT - 1)
        for (let time = 0; time < LIMIT; time++) {
            expect(await limiter.isReached(KEY, LIMIT, PERIOD)).toBe(false)
        }
        await takeMany(1)
        expect(await limiter.isReached(KEY, LIMIT, PERIOD)).toBe(true)

        // Until the same moment as take() gives out entries again.
        jest.advanceTimersByTime(PERIOD - 1)
        expect(await limiter.isReached(KEY, LIMIT, PERIOD)).toBe(true)
        jest.advanceTimersByTime(1)
        expect(await limiter.isReached(KEY, LIMIT, PERIOD)).toBe(false)
    })

    it('Should let an entry be given back', async function() {
        const entry = await limiter.take(KEY, LIMIT, PERIOD)
        expect(await takeMany(LIMIT)).toBe(LIMIT - 1)

        await limiter.giveBack(KEY, entry)
        expect(await takeMany(LIMIT)).toBe(1)
    })

    it('Should give every entry back when a limit is cleared', async function() {
        expect(await takeMany(LIMIT)).toBe(LIMIT)
        await limiter.clear(KEY)
        expect(await takeMany(LIMIT + 1)).toBe(LIMIT)
    })

    it('Should only keep a limit for as long as it has something to count', async function() {
        await takeMany(1)
        expect(redis.expirations.get(KEY)).toBe(PERIOD)
    })
})
