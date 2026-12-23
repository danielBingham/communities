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
import './AboutSection.css'

/**
 * A full width band of an About page, with its content centered in a
 * column.  The bands alternate backgrounds to separate the page's sections.
 *
 * @param {Object} props
 * @param {string} [props.id] The section's id, for linking to it.
 * @param {string} [props.background='white'] 'white', 'aqua' (the welcome
 * page's gradient), 'aqua-reverse' (the same gradient the other way), or
 * 'navy'.
 * @param {string} [props.className] Classes to add to the section.
 * @param {string} [props.innerClassName] Classes to add to the centered
 * column.
 * @param {string} [props.labelledBy] The id of the section's heading, so the
 * section is announced by it.
 * @param {JSX.Element|JSX.Element[]} props.children The section's content.
 *
 * @returns {JSX.Element}
 */
const AboutSection = function({ id, background, className, innerClassName, labelledBy, children }) {
    return (
        <section
            id={id}
            className={`about-section about-section--${ background ? background : 'white' } ${ className ? className : '' }`}
            aria-labelledby={labelledBy}
        >
            <div className={`about-section__inner ${ innerClassName ? innerClassName : '' }`}>
                { children }
            </div>
        </section>
    )
}

export default AboutSection
