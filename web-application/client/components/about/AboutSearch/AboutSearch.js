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
import { MagnifyingGlassIcon } from '@heroicons/react/24/solid'

import '../theme.css'
import './AboutSearch.css'

/**
 * A large, rounded search box for the About pages, which keeps its look in
 * every theme.  It only reports what's typed: the page decides what matches.
 *
 * @param {Object} props
 * @param {string} props.value What's in the box.
 * @param {Function} props.onChange Called with the new value as it's typed.
 * @param {string} props.label What the box searches, for screen readers
 * ("Search the questions").
 * @param {string} [props.placeholder] Shown while the box is empty.  Defaults
 * to `label`.
 * @param {string} [props.className] Classes to add to the box.
 *
 * @returns {JSX.Element}
 */
const AboutSearch = function({ value, onChange, label, placeholder, className }) {
    return (
        <div className={`about-search ${ className ? className : '' }`} role="search">
            <MagnifyingGlassIcon className="about-search__icon" aria-hidden="true" />
            <input
                type="search"
                className="about-search__input"
                value={value}
                onChange={(event) => onChange(event.target.value)}
                placeholder={ placeholder ? placeholder : label }
                aria-label={label}
                autoComplete="off"
                spellCheck="false"
            />
        </div>
    )
}

export default AboutSearch
