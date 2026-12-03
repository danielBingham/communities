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
import { useMemo, useState } from 'react'

import { buildSeries, niceScale, formatAxisValue, axisLabelIndexes } from './statSeries'

import './StatChart.css'

// The chart's drawing size, in SVG units.  It's drawn at its card's width,
// which is about the same, so text stays close to its CSS size.
const WIDTH = 340
const HEIGHT = 180
const MARGIN_TOP = 8
const MARGIN_RIGHT = 6
const MARGIN_BOTTOM = 20

// About how wide a character of the 11px axis labels is, to fit them.
const CHARACTER_WIDTH = 6.5

const COLUMN_MAX_WIDTH = 24
const COLUMN_GAP = 2
const COLUMN_RADIUS = 4

/**
 * The outline of a column: square at the baseline, with rounded corners at
 * its top.
 *
 * @param {number} x Its left edge.
 * @param {number} y Its top.
 * @param {number} width
 * @param {number} height
 *
 * @returns {string} An SVG path.
 */
const columnPath = function(x, y, width, height) {
    const radius = Math.min(COLUMN_RADIUS, width / 2, height)
    return `M ${x} ${y + height}`
        + ` L ${x} ${y + radius}`
        + ` A ${radius} ${radius} 0 0 1 ${x + radius} ${y}`
        + ` L ${x + width - radius} ${y}`
        + ` A ${radius} ${radius} 0 0 1 ${x + width} ${y + radius}`
        + ` L ${x + width} ${y + height} Z`
}

/**
 * A column chart of one stat over time, oldest on the left: a column for
 * each day or month, with the current one drawn as a lighter outline while
 * it's still counting.
 *
 * Hovering over a column, or focusing the chart and moving with the arrow
 * keys, shows its value and period, and a table under the chart lists them
 * all.  It draws with plain SVG, at its container's width.
 *
 * @param {Object} props
 * @param {string} props.title What the chart counts, such as "Daily Active
 * Users", for its accessible name and the table's heading.
 * @param {Object[]|null} [props.rows] The stat's rows from the server; see
 * buildSeries().
 * @param {string} [props.granularity='month'] 'day' or 'month'.
 * @param {Date} [props.now] The current time; defaults to now.  For tests.
 *
 * @returns {JSX.Element}
 */
const StatChart = function({ title, rows, granularity, now }) {
    granularity = granularity ?? 'month'

    const series = useMemo(() => buildSeries(rows, { granularity: granularity, now: now }), [ rows, granularity, now ])

    // The index of the column being hovered or read with the keyboard.
    const [ active, setActive ] = useState(null)

    if ( series.length === 0 ) {
        return <div className="stat-chart__empty">No data yet.</div>
    }

    const scale = niceScale(Math.max(...series.map((point) => point.value)))
    const tickLabels = scale.ticks.map((tick) => formatAxisValue(tick, scale.max))

    const left = Math.ceil(Math.max(...tickLabels.map((label) => label.length)) * CHARACTER_WIDTH) + 8
    const right = WIDTH - MARGIN_RIGHT
    const top = MARGIN_TOP
    const bottom = HEIGHT - MARGIN_BOTTOM

    const band = (right - left) / series.length
    const columnWidth = Math.max(1, Math.min(COLUMN_MAX_WIDTH, band - COLUMN_GAP))
    const yFor = (value) => bottom - ( value / scale.max ) * ( bottom - top )
    const centerOf = (index) => left + band * ( index + 0.5 )

    const periodName = granularity === 'day' ? 'day' : 'month'

    /**
     * Move through the columns with the arrow keys, Home and End.
     *
     * @param {KeyboardEvent} event
     *
     * @returns {void}
     */
    const onKeyDown = function(event) {
        const last = series.length - 1
        let next = null
        if ( event.key === 'ArrowLeft' ) {
            next = active === null ? last : Math.max(0, active - 1)
        } else if ( event.key === 'ArrowRight' ) {
            next = active === null ? last : Math.min(last, active + 1)
        } else if ( event.key === 'Home' ) {
            next = 0
        } else if ( event.key === 'End' ) {
            next = last
        }

        if ( next !== null ) {
            event.preventDefault()
            setActive(next)
        }
    }

    // ======= Render ===============================================

    const grid = scale.ticks.map((tick, index) => {
        const y = Math.round(yFor(tick)) + 0.5
        return (
            <g key={tick}>
                <line className="stat-chart__grid" x1={left} x2={right} y1={y} y2={y} />
                <text className="stat-chart__axis-label" x={left - 6} y={yFor(tick)} textAnchor="end" dominantBaseline="middle">
                    { tickLabels[index] }
                </text>
            </g>
        )
    })

    const axisLabels = axisLabelIndexes(series.length, granularity).map((index) => {
        const label = series[index].shortLabel
        const halfWidth = label.length * CHARACTER_WIDTH / 2
        const x = Math.min(Math.max(centerOf(index), halfWidth), WIDTH - halfWidth)
        return (
            <text key={series[index].key} className="stat-chart__axis-label" x={x} y={HEIGHT - 5} textAnchor="middle">
                { label }
            </text>
        )
    })

    const columns = series.map((point, index) => {
        if ( point.value <= 0 ) {
            return null
        }

        const y = yFor(point.value)
        let className = 'stat-chart__column'
        if ( point.inProgress ) {
            className += ' stat-chart__column--in-progress'
        }
        if ( index === active ) {
            className += ' stat-chart__column--active'
        }

        return (
            <path key={point.key} className={className}
                d={columnPath(centerOf(index) - columnWidth / 2, y, columnWidth, bottom - y)} />
        )
    })

    // Each column's hover target is its whole band, top to bottom, so a short
    // column is as easy to hover as a tall one.
    const targets = series.map((point, index) => (
        <rect key={point.key} className="stat-chart__target"
            x={left + band * index} y={top} width={band} height={bottom - top}
            onMouseEnter={() => setActive(index)} />
    ))

    let tooltip = null
    let announcement = ''
    if ( active !== null && series[active] ) {
        const point = series[active]
        const label = point.inProgress ? `${point.label} (so far)` : point.label
        const value = point.value.toLocaleString('en-US')
        announcement = `${label}: ${value}`

        const center = centerOf(active)
        let alignment = 'middle'
        if ( center < WIDTH * 0.25 ) {
            alignment = 'start'
        } else if ( center > WIDTH * 0.75 ) {
            alignment = 'end'
        }

        tooltip = (
            <div className={`stat-chart__tooltip stat-chart__tooltip--${alignment}`} aria-hidden="true"
                style={{ left: `${center / WIDTH * 100}%`, top: `${yFor(point.value) / HEIGHT * 100}%` }}>
                <div className="stat-chart__tooltip-value">{ value }</div>
                <div className="stat-chart__tooltip-label">{ label }</div>
            </div>
        )
    }

    const tableRows = [ ...series ].reverse().map((point) => (
        <tr key={point.key}>
            <td>{ point.label }{ point.inProgress ? ' (so far)' : '' }</td>
            <td className="stat-chart__table-value">{ point.value.toLocaleString('en-US') }</td>
        </tr>
    ))

    return (
        <div className="stat-chart-container">
            <div className="stat-chart" tabIndex={0} role="group"
                aria-label={`${title} chart. Use the left and right arrow keys to read each ${periodName}.`}
                onKeyDown={onKeyDown}
                onFocus={() => { if ( active === null ) { setActive(series.length - 1) } }}
                onBlur={() => setActive(null)}
                onMouseLeave={() => setActive(null)}
            >
                <svg className="stat-chart__svg" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true" focusable="false">
                    { grid }
                    { active !== null && <rect className="stat-chart__hover-band" x={left + band * active} y={top} width={band} height={bottom - top} /> }
                    { columns }
                    { axisLabels }
                    { targets }
                </svg>
                { tooltip }
                <div className="stat-chart__announcement" aria-live="polite">{ announcement }</div>
            </div>
            <details className="stat-chart__table">
                <summary>Table</summary>
                <table>
                    <thead>
                        <tr>
                            <th scope="col">{ granularity === 'day' ? 'Day' : 'Month' }</th>
                            <th scope="col" className="stat-chart__table-value">{ title }</th>
                        </tr>
                    </thead>
                    <tbody>
                        { tableRows }
                    </tbody>
                </table>
            </details>
        </div>
    )
}

export default StatChart
