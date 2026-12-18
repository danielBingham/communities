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
import './AboutProfile.css'

/**
 * A person: their photo beside their name, role and bio.
 *
 * 'feature' is for the page's lead person: a large 4:5 portrait.  'standard'
 * is for everyone else: a round photo, which stays in view while a long bio
 * scrolls past it.  Both put the text in the same column, so a feature and
 * the standard profiles under it line up.
 *
 * The photo is decorative: the name beside it says who it is.
 *
 * @param {Object} props
 * @param {string} props.id The profile's id, which a link can point to
 * (`#id`).
 * @param {string} props.name The person's name.
 * @param {string} [props.role] Their role, shown under their name.
 * @param {string} props.photo Their photo's address.
 * @param {string} [props.size='standard'] 'feature' or 'standard'.
 * @param {number} [props.level=3] The name's heading level.
 * @param {JSX.Element|JSX.Element[]} props.children Their bio.
 *
 * @returns {JSX.Element}
 */
const AboutProfile = function({ id, name, role, photo, size, level, children }) {
    const Heading = `h${ level >= 1 && level <= 6 ? level : 3 }`
    const variant = size === 'feature' ? 'feature' : 'standard'

    return (
        <article id={id} className={`about-profile about-profile--${variant}`} aria-labelledby={`${id}-name`}>
            <div className="about-profile__photo">
                <img src={photo} alt="" loading={variant === 'feature' ? 'eager' : 'lazy'} />
            </div>
            <div className="about-profile__text">
                <div className="about-profile__header">
                    <Heading id={`${id}-name`} className="about-profile__name">{ name }</Heading>
                    { role && <p className="about-profile__role">{ role }</p> }
                </div>
                <div className="about-profile__bio">
                    { children }
                </div>
            </div>
        </article>
    )
}

export default AboutProfile
