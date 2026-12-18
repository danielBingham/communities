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
import '../theme.css'
import './AboutBoardDiagram.css'

// The diagram's geometry, in viewBox units: a half ring centered on (CX, CY),
// split down the middle with a GAP either side.
const CX = 210
const CY = 205
const OUTER = 190
const INNER = 105
const GAP = 4
const MIDDLE = (OUTER + INNER) / 2

/**
 * Find the point on the middle of the ring at `degrees`, measured counter
 * clockwise from the right.
 *
 * @param {number} degrees The angle.
 *
 * @returns {number[]} The point's x and y.
 */
const pointAt = function(degrees) {
    const radians = degrees * Math.PI / 180
    return [ CX + MIDDLE * Math.cos(radians), CY - MIDDLE * Math.sin(radians) ]
}

/**
 * The cooperative's board as a half ring, split in two: half its seats
 * elected by users and half by workers.
 *
 * It's drawn in the page, rather than as an image, so its labels use the
 * page's fonts, and it's one image to a screen reader, with a label that
 * says what it shows.
 *
 * @param {Object} props
 * @param {string} [props.className] Classes to add to the diagram.
 *
 * @returns {JSX.Element}
 */
const AboutBoardDiagram = function({ className }) {
    const users = `M ${CX - OUTER} ${CY} A ${OUTER} ${OUTER} 0 0 1 ${CX - GAP} ${CY - OUTER} `
        + `L ${CX - GAP} ${CY - INNER} A ${INNER} ${INNER} 0 0 0 ${CX - INNER} ${CY} Z`
    const workers = `M ${CX + GAP} ${CY - OUTER} A ${OUTER} ${OUTER} 0 0 1 ${CX + OUTER} ${CY} `
        + `L ${CX + INNER} ${CY} A ${INNER} ${INNER} 0 0 0 ${CX + GAP} ${CY - INNER} Z`

    const [ usersX, usersY ] = pointAt(135)
    const [ workersX, workersY ] = pointAt(45)

    return (
        <svg
            className={`about-board-diagram ${ className ? className : '' }`}
            viewBox="0 0 420 262"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="The board: half elected by users, half elected by workers."
        >
            <path className="about-board-diagram__users" d={users} />
            <path className="about-board-diagram__workers" d={workers} />
            <text className="about-board-diagram__half" x={usersX} y={usersY + 13} textAnchor="middle">&frac12;</text>
            <text className="about-board-diagram__half" x={workersX} y={workersY + 13} textAnchor="middle">&frac12;</text>
            <text className="about-board-diagram__title" x={CX} y={CY - 14} textAnchor="middle">The Board</text>
            <text className="about-board-diagram__label about-board-diagram__label--users" x={CX - OUTER} y={CY + 36} textAnchor="start">Elected by users</text>
            <text className="about-board-diagram__label about-board-diagram__label--workers" x={CX + OUTER} y={CY + 36} textAnchor="end">Elected by workers</text>
        </svg>
    )
}

export default AboutBoardDiagram
