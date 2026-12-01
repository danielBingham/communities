/******************************************************************************
 * The admin dashboard's chart data: the server's rows turned into one point
 * per UTC day or month, gaps filled, the current period marked; the y axis's
 * scale and labels; and which periods the x axis labels.
 ******************************************************************************/

import {
    buildSeries,
    niceScale,
    formatAxisValue,
    axisLabelIndexes,
    formatPeriod,
    formatPeriodShort
} from '/components/admin/dashboard/statSeries'

describe('statSeries', function() {

    // Late on December 1st in UTC: still November 30th in the Americas.
    const now = new Date('2026-12-01T23:30:00Z')

    describe('buildSeries()', function() {
        it('Should put days oldest first, and mark only today in progress', function() {
            const rows = [
                { stat: 3, day: '2026-12-01' },
                { stat: 6, day: '2026-11-30' },
                { stat: 4, day: '2026-11-29' }
            ]

            const series = buildSeries(rows, { granularity: 'day', now })

            expect(series.map((point) => point.key)).toEqual([ '2026-11-29', '2026-11-30', '2026-12-01' ])
            expect(series.map((point) => point.value)).toEqual([ 4, 6, 3 ])
            expect(series.map((point) => point.inProgress)).toEqual([ false, false, true ])
            expect(series[2].label).toBe('Dec 1, 2026')
            expect(series[2].shortLabel).toBe('Dec 1')
        })

        it('Should fill missing months with 0, through the current month', function() {
            const rows = [
                { stat: '5', month: '2026-08-01T00:00:00.000Z' },
                { stat: '2', month: '2026-10-01T00:00:00.000Z' }
            ]

            const series = buildSeries(rows, { granularity: 'month', now })

            expect(series.map((point) => point.key)).toEqual([ '2026-08', '2026-09', '2026-10', '2026-11', '2026-12' ])
            expect(series.map((point) => point.value)).toEqual([ 5, 0, 2, 0, 0 ])
            expect(series.map((point) => point.inProgress)).toEqual([ false, false, false, false, true ])
            expect(series[0].label).toBe('August 2026')
            expect(series[0].shortLabel).toBe(`Aug '26`)
        })

        it('Should read months given as their first day, and default to months', function() {
            const series = buildSeries([ { stat: 7, month: '2026-12-01' } ], { now })

            expect(series).toEqual([
                { key: '2026-12', value: 7, inProgress: true, label: 'December 2026', shortLabel: `Dec '26` }
            ])
        })

        it('Should fill across a year boundary', function() {
            const rows = [ { stat: 1, month: '2025-11-01' } ]

            const series = buildSeries(rows, { granularity: 'month', now: new Date('2026-02-10T00:00:00Z') })

            expect(series.map((point) => point.key)).toEqual([ '2025-11', '2025-12', '2026-01', '2026-02' ])
        })

        it('Should keep only the most recent periods', function() {
            const rows = [ { stat: 1, day: '2026-10-01' } ]

            const series = buildSeries(rows, { granularity: 'day', now })

            expect(series.length).toBe(30)
            expect(series[0].key).toBe('2026-11-02')
            expect(series[29].key).toBe('2026-12-01')
        })

        it('Should skip rows without a period', function() {
            const rows = [ { stat: 4, month: null }, { stat: 2, month: '2026-12-01' } ]

            const series = buildSeries(rows, { granularity: 'month', now })

            expect(series.map((point) => point.value)).toEqual([ 2 ])
        })

        it('Should return nothing when there are no rows', function() {
            expect(buildSeries(null, { now })).toEqual([])
            expect(buildSeries([], { granularity: 'day', now })).toEqual([])
        })
    })

    describe('niceScale()', function() {
        it('Should give a clean top and at most five whole-number ticks', function() {
            expect(niceScale(6)).toEqual({ max: 6, ticks: [ 0, 2, 4, 6 ] })
            expect(niceScale(9)).toEqual({ max: 10, ticks: [ 0, 5, 10 ] })
            expect(niceScale(3)).toEqual({ max: 3, ticks: [ 0, 1, 2, 3 ] })
            expect(niceScale(1)).toEqual({ max: 1, ticks: [ 0, 1 ] })
            expect(niceScale(1234)).toEqual({ max: 1500, ticks: [ 0, 500, 1000, 1500 ] })
        })

        it('Should still draw an axis when everything is 0', function() {
            expect(niceScale(0)).toEqual({ max: 1, ticks: [ 0, 1 ] })
        })
    })

    describe('formatAxisValue()', function() {
        it('Should write values in full on an axis under 10,000', function() {
            expect(formatAxisValue(1500, 1500)).toBe('1,500')
        })

        it('Should write every value compactly on an axis that reaches 10,000', function() {
            expect(formatAxisValue(15000, 20000)).toBe('15K')
            expect(formatAxisValue(5000, 20000)).toBe('5K')
            expect(formatAxisValue(0, 20000)).toBe('0')
        })
    })

    describe('axisLabelIndexes()', function() {
        it('Should label every week of days, ending with the newest', function() {
            expect(axisLabelIndexes(30, 'day')).toEqual([ 1, 8, 15, 22, 29 ])
        })

        it('Should label fewer months the more there are, ending with the newest', function() {
            expect(axisLabelIndexes(24, 'month')).toEqual([ 5, 11, 17, 23 ])
            expect(axisLabelIndexes(10, 'month')).toEqual([ 0, 3, 6, 9 ])
            expect(axisLabelIndexes(4, 'month')).toEqual([ 0, 1, 2, 3 ])
        })
    })

    describe('formatPeriod() and formatPeriodShort()', function() {
        it('Should name days and months in UTC', function() {
            expect(formatPeriod('2026-11-30', 'day')).toBe('Nov 30, 2026')
            expect(formatPeriod('2026-11', 'month')).toBe('November 2026')
            expect(formatPeriodShort('2026-11-30', 'day')).toBe('Nov 30')
            expect(formatPeriodShort('2026-11', 'month')).toBe(`Nov '26`)
        })
    })
})
