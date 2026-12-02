const UserActivityDAO = require('../../daos/UserActivityDAO')

describe('UserActivityDAO', function() {

    const core = {
        database: {
            query: jest.fn()
        }
    }

    beforeEach(function() {
        core.database.query.mockReset()
    })

    describe('selectUserActivities()', function() {
        it('Should select and hydrate the rows, newest day first by default', async function() {
            core.database.query.mockResolvedValue({ rowCount: 2, rows: [
                { UserActivity_id: 'activity-2', UserActivity_userId: 'user-1', UserActivity_activeDate: '2026-12-02' },
                { UserActivity_id: 'activity-1', UserActivity_userId: 'user-1', UserActivity_activeDate: '2026-12-01' }
            ] })

            const dao = new UserActivityDAO(core)
            const results = await dao.selectUserActivities({ where: 'user_activity_history.user_id = $1', params: [ 'user-1' ] })

            expect(results.list).toEqual([ 'activity-2', 'activity-1' ])
            expect(results.dictionary['activity-1']).toEqual({ id: 'activity-1', userId: 'user-1', activeDate: '2026-12-01' })

            const [ sql, params ] = core.database.query.mock.calls[0]
            expect(params).toEqual([ 'user-1' ])
            expect(sql).toMatch(/user_activity_history\.active_date as "UserActivity_activeDate"/)
            expect(sql).toMatch(/WHERE user_activity_history\.user_id = \$1/)
            expect(sql).toMatch(/ORDER BY user_activity_history\.active_date DESC/)
        })

        it('Should select every row without a query', async function() {
            core.database.query.mockResolvedValue({ rowCount: 0, rows: [] })

            const dao = new UserActivityDAO(core)
            const results = await dao.selectUserActivities()

            expect(results).toEqual({ dictionary: {}, list: [] })
            const [ sql, params ] = core.database.query.mock.calls[0]
            expect(params).toEqual([])
            expect(sql).not.toMatch(/WHERE/)
        })
    })

    describe('recordConnection()', function() {
        it('Should pass the user and throttle, and return the UTC day', async function() {
            core.database.query.mockResolvedValue({ rowCount: 1, rows: [ { day: '2026-12-01' } ] })

            const dao = new UserActivityDAO(core)
            const day = await dao.recordConnection('user-1', 150)

            expect(day).toBe('2026-12-01')
            expect(core.database.query).toHaveBeenCalledTimes(1)

            const [ sql, params ] = core.database.query.mock.calls[0]
            expect(params).toEqual([ 'user-1', 150 ])
            expect(sql).toMatch(/UPDATE users SET active_date = now\(\)/)
            expect(sql).toMatch(/INSERT INTO user_activity_history/)
            expect(sql).toMatch(/ON CONFLICT \(user_id, active_date\) DO NOTHING/)
            expect(sql).toMatch(/AT TIME ZONE 'UTC'/)
        })

        it('Should let a database error through', async function() {
            core.database.query.mockRejectedValue(new Error('Database down.'))

            const dao = new UserActivityDAO(core)

            await expect(dao.recordConnection('user-1', 150)).rejects.toThrow('Database down.')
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

        it('Should let a database error through', async function() {
            core.database.query.mockRejectedValue(new Error('Database down.'))

            const dao = new UserActivityDAO(core)

            await expect(dao.touchUser('user-1', 150)).rejects.toThrow('Database down.')
        })
    })

    describe('recordActiveDay()', function() {
        it('Should insert the day, doing nothing on a duplicate', async function() {
            core.database.query.mockResolvedValue({ rowCount: 0, rows: [] })

            const dao = new UserActivityDAO(core)
            await dao.recordActiveDay('user-1', '2026-12-02')

            const [ sql, params ] = core.database.query.mock.calls[0]
            expect(params).toEqual([ 'user-1', '2026-12-02' ])
            expect(sql).toMatch(/INSERT INTO user_activity_history/)
            expect(sql).toMatch(/ON CONFLICT \(user_id, active_date\) DO NOTHING/)
        })

        it('Should let a database error through', async function() {
            core.database.query.mockRejectedValue(new Error('Database down.'))

            const dao = new UserActivityDAO(core)

            await expect(dao.recordActiveDay('user-1', '2026-12-02')).rejects.toThrow('Database down.')
        })
    })
})
