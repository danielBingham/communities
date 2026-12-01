const Logger = require('../../logger')

const DAOError = require('../../errors/DAOError')
const UserActivityDAO = require('../../daos/UserActivityDAO')

describe('UserActivityDAO', function() {

    const core = {
        logger: new Logger(),
        database: {
            query: jest.fn()
        }
    }

    beforeEach(function() {
        core.database.query.mockReset()
        core.logger.level = -1
    })

    describe('recordConnection()', function() {
        it('Should pass the user, platform and throttle, and return the UTC day', async function() {
            core.database.query.mockResolvedValue({ rowCount: 1, rows: [ { day: '2026-12-01' } ] })

            const dao = new UserActivityDAO(core)
            const day = await dao.recordConnection('user-1', 'ios', 150)

            expect(day).toBe('2026-12-01')
            expect(core.database.query).toHaveBeenCalledTimes(1)

            const [ sql, params ] = core.database.query.mock.calls[0]
            expect(params).toEqual([ 'user-1', 'ios', 150 ])
            expect(sql).toMatch(/UPDATE users SET active_date = now\(\)/)
            expect(sql).toMatch(/INSERT INTO user_activity_history/)
            expect(sql).toMatch(/ON CONFLICT \(user_id, active_date, platform\) DO NOTHING/)
            expect(sql).toMatch(/AT TIME ZONE 'UTC'/)
        })

        it('Should throw a DAOError when the query fails', async function() {
            core.database.query.mockRejectedValue(new Error('Database down.'))

            const dao = new UserActivityDAO(core)

            await expect(dao.recordConnection('user-1', 'web', 150)).rejects.toThrow(DAOError)
        })
    })

    describe('touchUser()', function() {
        it('Should pass the user and throttle, and report the day and whether it wrote', async function() {
            core.database.query.mockResolvedValue({ rowCount: 1, rows: [ { day: '2026-12-01', touched: 1 } ] })

            const dao = new UserActivityDAO(core)
            const result = await dao.touchUser('user-1', 150)

            expect(result).toEqual({ day: '2026-12-01', touched: true })

            const [ sql, params ] = core.database.query.mock.calls[0]
            expect(params).toEqual([ 'user-1', 150 ])
            expect(sql).toMatch(/active_date IS NULL OR active_date < now\(\) - \$2::int \* interval '1 second'/)
        })

        it(`Should report when another connection had already written`, async function() {
            core.database.query.mockResolvedValue({ rowCount: 1, rows: [ { day: '2026-12-01', touched: 0 } ] })

            const dao = new UserActivityDAO(core)

            expect(await dao.touchUser('user-1', 150)).toEqual({ day: '2026-12-01', touched: false })
        })

        it('Should throw a DAOError when the query fails', async function() {
            core.database.query.mockRejectedValue(new Error('Database down.'))

            const dao = new UserActivityDAO(core)

            await expect(dao.touchUser('user-1', 150)).rejects.toThrow(DAOError)
        })
    })

    describe('recordActiveDay()', function() {
        it('Should insert the day for the platform, doing nothing on a duplicate', async function() {
            core.database.query.mockResolvedValue({ rowCount: 0, rows: [] })

            const dao = new UserActivityDAO(core)
            await dao.recordActiveDay('user-1', 'android', '2026-12-02')

            const [ sql, params ] = core.database.query.mock.calls[0]
            expect(params).toEqual([ 'user-1', 'android', '2026-12-02' ])
            expect(sql).toMatch(/INSERT INTO user_activity_history/)
            expect(sql).toMatch(/ON CONFLICT \(user_id, active_date, platform\) DO NOTHING/)
        })

        it('Should throw a DAOError when the query fails', async function() {
            core.database.query.mockRejectedValue(new Error('Database down.'))

            const dao = new UserActivityDAO(core)

            await expect(dao.recordActiveDay('user-1', 'web', '2026-12-02')).rejects.toThrow(DAOError)
        })
    })
})
