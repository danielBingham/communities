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
import { Link, useLocation } from 'react-router-dom'

import { ArrowLeftIcon, ArrowRightIcon } from '@heroicons/react/24/solid'

import '../theme.css'
import './AboutPager.css'

/**
 * Get the address of a page of the list: the current address, with its
 * `page` set.
 *
 * @param {string} search The current address's query string.
 * @param {number} page The page.
 *
 * @returns {string} The query string for the page, from `?`.
 */
export const getPageSearch = function(search, page) {
    const params = new URLSearchParams(search)
    params.set('page', page)
    return `?${params.toString()}`
}

/**
 * Links to the page before and after this one, for a paged list on the
 * About pages, with which page this is between them.  The links are real
 * links, so a page can be opened in a new tab or shared.
 *
 * @param {Object} props
 * @param {number} props.page This page, counting from 1.
 * @param {number} props.numberOfPages How many pages there are.
 * @param {string} props.label What the pager is, for screen readers: "Pages
 * of news".
 * @param {string} [props.previousText='Previous'] The link to the page before.
 * @param {string} [props.nextText='Next'] The link to the page after.
 *
 * @returns {JSX.Element|null} Nothing, when there's only one page.
 */
const AboutPager = function({ page, numberOfPages, label, previousText, nextText }) {
    const location = useLocation()

    if ( ! (numberOfPages > 1) ) {
        return null
    }

    const previous = previousText ? previousText : 'Previous'
    const next = nextText ? nextText : 'Next'

    return (
        <nav className="about-pager" aria-label={label}>
            <span className="about-pager__previous">
                { page > 1 ? (
                    <Link to={{ search: getPageSearch(location.search, page - 1) }} rel="prev">
                        <ArrowLeftIcon aria-hidden="true" />{ previous }
                    </Link>
                ) : (
                    <span className="about-pager__unavailable" aria-hidden="true"><ArrowLeftIcon />{ previous }</span>
                )}
            </span>
            <span className="about-pager__position">Page { page } of { numberOfPages }</span>
            <span className="about-pager__next">
                { page < numberOfPages ? (
                    <Link to={{ search: getPageSearch(location.search, page + 1) }} rel="next">
                        { next }<ArrowRightIcon aria-hidden="true" />
                    </Link>
                ) : (
                    <span className="about-pager__unavailable" aria-hidden="true">{ next }<ArrowRightIcon /></span>
                )}
            </span>
        </nav>
    )
}

export default AboutPager
