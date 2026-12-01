/******************************************************************************
 * The admin dashboard's stat rows: the label for each day or month (UTC),
 * with the current one marked "so far" where the card asks for it, and the
 * counts by platform.
 ******************************************************************************/

jest.mock('/logger', () => ({
    __esModule: true,
    default: { error: jest.fn(), warn: jest.fn(), info: jest.fn(), debug: jest.fn(), verbose: jest.fn() }
}))

import { formatStatLabel, formatPlatforms } from '/components/admin/dashboard/AdminDashboard'

describe('AdminDashboard', function() {

    // Late on December 1st in UTC: still November 30th in the Americas.
    const now = new Date('2026-12-01T23:30:00Z')

    describe('formatStatLabel()', function() {
        it('Should label a month row with its month and year, in UTC', function() {
            expect(formatStatLabel({ stat: 3, month: '2026-11-01T00:00:00.000Z' }, { now })).toBe('November 2026')
            expect(formatStatLabel({ stat: 3, month: '2026-11-01' }, { granularity: 'month', now })).toBe('November 2026')
        })

        it('Should label a day row with its date, in UTC', function() {
            expect(formatStatLabel({ stat: 3, day: '2026-11-30' }, { granularity: 'day', now })).toBe('Nov 30, 2026')
        })

        it(`Should only mark today's row "so far" when asked to`, function() {
            expect(formatStatLabel({ stat: 3, day: '2026-12-01' }, { granularity: 'day', now })).toBe('Dec 1, 2026')
            expect(formatStatLabel({ stat: 3, day: '2026-12-01' }, { granularity: 'day', markInProgress: true, now })).toBe('Dec 1, 2026 (so far)')
            expect(formatStatLabel({ stat: 3, day: '2026-11-30' }, { granularity: 'day', markInProgress: true, now })).toBe('Nov 30, 2026')
        })

        it(`Should only mark this month's row "so far" when asked to`, function() {
            expect(formatStatLabel({ stat: 3, month: '2026-12-01' }, { granularity: 'month', now })).toBe('December 2026')
            expect(formatStatLabel({ stat: 3, month: '2026-12-01' }, { granularity: 'month', markInProgress: true, now })).toBe('December 2026 (so far)')
            expect(formatStatLabel({ stat: 3, month: '2026-11-01' }, { granularity: 'month', markInProgress: true, now })).toBe('November 2026')
        })
    })

    describe('formatPlatforms()', function() {
        it('Should list the platforms in a fixed order, whatever order they come in', function() {
            expect(formatPlatforms({ android: 2, web: 12, ios: 3 })).toBe('Web 12 · iOS 3 · Android 2')
        })

        it('Should leave out platforms without activity', function() {
            expect(formatPlatforms({ ios: 3, android: 0 })).toBe('iOS 3')
        })

        it('Should include the test platform, which only development and staging have', function() {
            expect(formatPlatforms({ web: 1, test: 4 })).toBe('Web 1 · Test 4')
        })

        it('Should return null when there are no counts', function() {
            expect(formatPlatforms(undefined)).toBe(null)
            expect(formatPlatforms({})).toBe(null)
        })
    })
})
