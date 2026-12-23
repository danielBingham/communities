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
import { Link } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'

/**
 * Render a link in the About pages' Markdown: a path within Communities
 * navigates in the app, and an address off of Communities opens in a new tab.
 *
 * @param {Object} props The link's props from react-markdown.
 * @param {string} props.href The link's address.
 * @param {JSX.Element|JSX.Element[]} props.children The link's text.
 *
 * @returns {JSX.Element}
 */
const AboutMarkdownLink = function({ node, href, children, ...props }) {
    if ( typeof href === 'string' && href.startsWith('/') && ! href.startsWith('//') ) {
        return ( <Link to={href} {...props}>{ children }</Link> )
    } else if ( typeof href === 'string' && /^https?:\/\//i.test(href) ) {
        return ( <a href={href} target="_blank" rel="noopener noreferrer" {...props}>{ children }</a> )
    }

    return ( <a href={href} {...props}>{ children }</a> )
}

const components = {
    a: AboutMarkdownLink
}

/**
 * Markdown written for the About pages (the FAQ's answers, say), rendered
 * with links that stay in the app where they can.  Raw HTML in the Markdown
 * is shown as text rather than rendered (react-markdown's default).
 *
 * @param {Object} props
 * @param {string} props.children The Markdown.
 * @param {boolean} [props.inline=false] Whether to leave out the paragraph
 * around the text, to put it inside of an element that can't hold one.
 *
 * @returns {JSX.Element}
 */
const AboutMarkdown = function({ children, inline }) {
    if ( inline ) {
        return (
            <ReactMarkdown components={components} disallowedElements={[ 'p' ]} unwrapDisallowed>{ children }</ReactMarkdown>
        )
    }

    return (
        <ReactMarkdown components={components}>{ children }</ReactMarkdown>
    )
}

export default AboutMarkdown
