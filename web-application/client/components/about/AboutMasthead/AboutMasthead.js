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
import AboutSection from '/components/about/AboutSection'
import AboutMenu from '/components/about/AboutMenu'
import AboutHeading from '/components/about/AboutHeading'

import '../theme.css'
import './AboutMasthead.css'

/**
 * The opening band of a full width About page: the welcome page's gradient,
 * with the About menu at the top and the page's heading under it.
 *
 * It runs up behind the header, which is transparent on the About pages, so
 * the gradient shows through it.  For that, nothing around it may clip what
 * overflows vertically: `overflow: hidden` on a wrapper would cut off the
 * part behind the header.  Use `overflow-x: clip` to clip sideways.
 *
 * A 'slim' band holds only the About menu, for a page whose own heading
 * comes under it, as a news post's does.
 *
 * @param {Object} props
 * @param {string} [props.headingId] The heading's id, which labels the band.
 * Not used by a slim band.
 * @param {string} [props.title] The heading's heavy first line.  Not used by
 * a slim band.
 * @param {string} [props.subtitle] The heading's italic second line.
 * @param {string} [props.size='page'] 'hero' for the About page's large
 * opening, 'page' for the other About pages, or 'slim' for the menu alone.
 * @param {string} [props.className] Classes to add to the band.
 * @param {JSX.Element|JSX.Element[]} [props.children] What goes under the
 * heading.
 *
 * @returns {JSX.Element}
 */
const AboutMasthead = function({ headingId, title, subtitle, size, className, children }) {
    const isHero = size === 'hero'

    if ( size === 'slim' ) {
        return (
            <AboutSection
                background="aqua"
                className={`about-masthead about-masthead--slim ${ className ? className : '' }`}
                innerClassName="about-masthead__inner"
            >
                <AboutMenu className="about-masthead__menu" />
                { children }
            </AboutSection>
        )
    }

    return (
        <AboutSection
            background="aqua"
            className={`about-masthead about-masthead--${ isHero ? 'hero' : 'page' } ${ className ? className : '' }`}
            innerClassName="about-masthead__inner"
            labelledBy={headingId}
        >
            <AboutMenu className="about-masthead__menu" />
            <AboutHeading
                id={headingId}
                level={1}
                size={ isHero ? 'hero' : 'page' }
                align="center"
                title={title}
                subtitle={subtitle}
            />
            { children }
        </AboutSection>
    )
}

export default AboutMasthead
