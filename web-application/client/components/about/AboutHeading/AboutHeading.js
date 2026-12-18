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
import './AboutHeading.css'

/**
 * The marketing pages' two voice heading: a heavy Roboto title over a Georgia
 * italic subtitle ("Governed, / not owned"), as on the welcome page.
 *
 * Both lines are in one heading element, so a screen reader reads them as one
 * heading.
 *
 * @param {Object} props
 * @param {string} [props.id] The heading's id, so its section can be
 * labelled by it.
 * @param {string} props.title The heavy first line.
 * @param {string} [props.subtitle] The italic second line.
 * @param {number} [props.level=2] The heading's level: 1 to 6.
 * @param {string} [props.size='section'] 'hero' for the About page's opening
 * heading, 'page' for another About page's opening heading, 'large' for a
 * closing call to action, 'section', or 'small' for a section of a page
 * that's mostly reading.
 * @param {string} [props.align='left'] 'left' or 'center'.
 * @param {boolean} [props.inverse=false] Colors for a navy background.
 * @param {string} [props.className] Classes to add to the heading.
 *
 * @returns {JSX.Element}
 */
const AboutHeading = function({ id, title, subtitle, level, size, align, inverse, className }) {
    const Tag = `h${ level >= 1 && level <= 6 ? level : 2 }`

    const classes = [
        'about-heading',
        `about-heading--${ size ? size : 'section' }`,
        `about-heading--${ align ? align : 'left' }`,
        inverse === true ? 'about-heading--inverse' : '',
        className ? className : ''
    ].join(' ')

    return (
        <Tag id={id} className={classes}>
            <span className="about-heading__title">{ title }</span>
            { subtitle && <> <span className="about-heading__subtitle">{ subtitle }</span></> }
        </Tag>
    )
}

export default AboutHeading
