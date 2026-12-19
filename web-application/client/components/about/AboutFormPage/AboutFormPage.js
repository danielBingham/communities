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
import AboutHeading from '/components/about/AboutHeading'
import AboutCard from '/components/about/AboutCard'

import '../theme.css'
import './AboutFormPage.css'

/**
 * A page that's a form, in the About pages' style: a band with the page's
 * heading, which runs up behind the header as an About page's opening does,
 * and the form in a raised card over the band's lower edge.  The log in,
 * sign up and password reset request pages use it.
 *
 * Its colors are fixed, like the About pages', so `RootLayout` leaves Dark
 * Mode off on the pages that use it: add a new one to `ignoresDarkMode()`.
 * Nothing around it may clip what overflows vertically, or the part behind
 * the header would be cut off.
 *
 * @param {Object} props
 * @param {string} props.id The page's id.
 * @param {string} props.title The heading's heavy first line.
 * @param {string} [props.subtitle] The heading's italic second line.
 * @param {string} [props.width='narrow'] 'narrow' for a short form, or 'wide'
 * for a long one with explanations under its fields, such as the
 * registration form.
 * @param {JSX.Element|JSX.Element[]} props.children The form, or what the
 * page shows in its place, such as what it says once the form is sent.
 *
 * @returns {JSX.Element}
 */
const AboutFormPage = function({ id, title, subtitle, width, children }) {
    return (
        <div id={id} className={`about-form-page about-form-page--${ width === 'wide' ? 'wide' : 'narrow' }`}>
            <div className="about-form-page__masthead">
                <AboutHeading level={1} size="page" align="center" title={title} subtitle={subtitle} />
            </div>
            <AboutCard raised={true} className="about-form-page__card">
                { children }
            </AboutCard>
        </div>
    )
}

export default AboutFormPage
