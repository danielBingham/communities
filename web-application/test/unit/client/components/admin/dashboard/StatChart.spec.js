/**
 * @jest-environment jsdom
 */
/******************************************************************************
 * The admin dashboard's chart: a column for each day or month with anything
 * in it, the current one drawn as in progress; a tooltip on hover and on
 * keyboard focus; and a table of every value.
 ******************************************************************************/

import { act } from 'react'
import { createRoot } from 'react-dom/client'

import StatChart from '/components/admin/dashboard/StatChart'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('StatChart', function() {

    const now = new Date('2026-12-01T12:00:00Z')
    const rows = [
        { stat: 3, day: '2026-12-01' },
        { stat: 0, day: '2026-11-30' },
        { stat: 4, day: '2026-11-29' }
    ]

    let container = null
    let root = null

    beforeEach(function() {
        container = document.createElement('div')
        document.body.appendChild(container)
        root = createRoot(container)
    })

    afterEach(function() {
        act(() => root.unmount())
        container.remove()
    })

    /**
     * Render a chart of `rows` by day.
     *
     * @param {Object[]|null} chartRows The rows to chart.
     *
     * @returns {void}
     */
    const render = function(chartRows) {
        act(() => {
            root.render(<StatChart title="Daily Active Users" rows={chartRows} granularity="day" now={now} />)
        })
    }

    /**
     * Move the mouse onto an element, as React's onMouseEnter listens for.
     *
     * @param {Element} element
     *
     * @returns {void}
     */
    const hover = function(element) {
        act(() => {
            element.dispatchEvent(new MouseEvent('mouseover', { bubbles: true, relatedTarget: document.body }))
        })
    }

    /**
     * Press a key on an element.
     *
     * @param {Element} element
     * @param {string} key
     *
     * @returns {void}
     */
    const press = function(element, key) {
        act(() => {
            element.dispatchEvent(new KeyboardEvent('keydown', { key: key, bubbles: true }))
        })
    }

    const tooltip = () => container.querySelector('.stat-chart__tooltip')

    it('Should draw a column for each period with a value, the current one in progress', function() {
        render(rows)

        const columns = container.querySelectorAll('.stat-chart__column')
        expect(columns.length).toBe(2)
        expect(columns[0].classList.contains('stat-chart__column--in-progress')).toBe(false)
        expect(columns[1].classList.contains('stat-chart__column--in-progress')).toBe(true)

        // Every period can be hovered, even one at 0.
        expect(container.querySelectorAll('.stat-chart__target').length).toBe(3)
    })

    it('Should show the value and period of the column under the mouse', function() {
        render(rows)
        expect(tooltip()).toBe(null)

        const targets = container.querySelectorAll('.stat-chart__target')
        hover(targets[0])

        expect(tooltip().querySelector('.stat-chart__tooltip-value').textContent).toBe('4')
        expect(tooltip().querySelector('.stat-chart__tooltip-label').textContent).toBe('Nov 29, 2026')

        hover(targets[2])
        expect(tooltip().querySelector('.stat-chart__tooltip-value').textContent).toBe('3')
        expect(tooltip().querySelector('.stat-chart__tooltip-label').textContent).toBe('Dec 1, 2026 (so far)')

        act(() => {
            container.querySelector('.stat-chart').dispatchEvent(new MouseEvent('mouseout', { bubbles: true, relatedTarget: document.body }))
        })
        expect(tooltip()).toBe(null)
    })

    it('Should let the keyboard read each column, starting from the newest', function() {
        render(rows)
        const chart = container.querySelector('.stat-chart')

        act(() => chart.focus())
        expect(tooltip().querySelector('.stat-chart__tooltip-label').textContent).toBe('Dec 1, 2026 (so far)')
        expect(container.querySelector('.stat-chart__announcement').textContent).toBe('Dec 1, 2026 (so far): 3')

        press(chart, 'ArrowLeft')
        expect(tooltip().querySelector('.stat-chart__tooltip-value').textContent).toBe('0')

        press(chart, 'Home')
        expect(tooltip().querySelector('.stat-chart__tooltip-label').textContent).toBe('Nov 29, 2026')

        press(chart, 'ArrowLeft')
        expect(tooltip().querySelector('.stat-chart__tooltip-label').textContent).toBe('Nov 29, 2026')

        press(chart, 'End')
        expect(tooltip().querySelector('.stat-chart__tooltip-value').textContent).toBe('3')

        act(() => chart.blur())
        expect(tooltip()).toBe(null)
    })

    it('Should list every value in its table, newest first', function() {
        render(rows)

        const cells = [ ...container.querySelectorAll('.stat-chart__table tbody tr') ]
            .map((row) => [ ...row.querySelectorAll('td') ].map((cell) => cell.textContent))

        expect(cells).toEqual([
            [ 'Dec 1, 2026 (so far)', '3' ],
            [ 'Nov 30, 2026', '0' ],
            [ 'Nov 29, 2026', '4' ]
        ])
    })

    it('Should say there is no data yet when there are no rows', function() {
        render(null)

        expect(container.textContent).toBe('No data yet.')
        expect(container.querySelector('svg')).toBe(null)
    })
})
