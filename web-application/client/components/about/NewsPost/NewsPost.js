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

import { useSelector } from 'react-redux'
import { Link, useLocation } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'

import { ArrowLeftIcon, ArrowRightIcon } from '@heroicons/react/24/solid'
import { PencilIcon } from '@heroicons/react/24/outline'

import can, { Actions, Entities } from '/lib/permission'
import { formatNewsDate, getNewsDateTime, getNewsExcerpt, getReadingMinutes, isLongNewsPost, getNameKey } from '/lib/news'
import { usePublicUrl } from '/lib/hooks/usePublicUrl'

import { useNews } from '/lib/hooks/News'

import Button from '/components/ui/Button'
import Spinner from '/components/Spinner'
import Error404 from '/components/errors/Error404'
import { RequestErrorContent } from '/components/errors/RequestError'

import '../theme.css'
import './NewsPost.css'

/**
 * Render links in a post's Markdown: links within Communities navigate in
 * the app, and links off of Communities open in a new tab, the way the
 * hand written posts did.
 */
const NewsPostLink = function({ node, href, children, ...props }) {
    if ( typeof href === 'string' && href.startsWith('/') && ! href.startsWith('//') ) {
        return ( <Link to={href} {...props}>{ children }</Link> )
    } else if ( typeof href === 'string' && /^https?:\/\//i.test(href) ) {
        return ( <a href={href} target="_blank" rel="noopener noreferrer" {...props}>{ children }</a> )
    }

    return ( <a href={href} {...props}>{ children }</a> )
}

/**
 * Make a heading component that renders a Markdown heading at another level,
 * so a post's own headings sit under its title.
 *
 * @param {number} level The level to render at.
 *
 * @returns {function} The component.
 */
const headingAt = function(level) {
    const Tag = `h${Math.min(level, 6)}`
    const Heading = function({ node, children, ...props }) {
        return ( <Tag {...props}>{ children }</Tag> )
    }
    return Heading
}

/**
 * The Markdown components for a post on its own page, under its h1: a `#`
 * in the post becomes an h2, and the rest keep their levels.
 */
const pageComponents = {
    a: NewsPostLink,
    h1: headingAt(2)
}

/**
 * The Markdown components for a post in the list, under its h2: its
 * headings move down a level, so they sit under its title.
 */
const entryComponents = {
    a: NewsPostLink,
    h1: headingAt(3),
    h2: headingAt(3),
    h3: headingAt(4),
    h4: headingAt(5),
    h5: headingAt(6),
    h6: headingAt(6)
}

/**
 * Who wrote a post, with their photo if we have one, when, and how long it
 * takes to read.
 *
 * @param {Object} props
 * @param {Object} props.news The post.
 * @param {string} [props.photo] The address of the author's photo.
 * @param {boolean} [props.showDate] Whether to say when it was posted.
 *
 * @returns {JSX.Element}
 */
const NewsPostByline = function({ news, photo, showDate }) {
    const minutes = getReadingMinutes(news.content)

    return (
        <div className="news-post__byline">
            { photo && <img className="news-post__avatar" src={photo} alt="" /> }
            <p className="news-post__byline-text">
                <span className="news-post__author">{ news.author }</span>
                <span className="news-post__meta">
                    { showDate && (
                        <>
                            <time dateTime={getNewsDateTime(news.date)}>{ formatNewsDate(news.date, 'long') }</time>
                            <span className="news-post__dot" aria-hidden="true">·</span>
                        </>
                    )}
                    { minutes } min read
                </span>
            </p>
        </div>
    )
}

/**
 * The path of `author`'s photo in `authorPhotos`.  Names are matched by
 * getNameKey(), so a byline still gets its photo when the post writes the
 * name a little differently from the Team page.
 *
 * @param {Object} [authorPhotos] The paths of authors' photos, by name.
 * @param {string} author The post's author.
 *
 * @returns {string|null} The path, or null when there's no photo for them.
 */
export const getAuthorPhotoPath = function(authorPhotos, author) {
    const key = getNameKey(author)
    if ( ! authorPhotos || key === '' ) {
        return null
    }

    const name = Object.keys(authorPhotos).find((name) => getNameKey(name) === key)
    return name !== undefined ? authorPhotos[name] : null
}

/**
 * A News post, with its content rendered from Markdown.
 *
 * As an 'entry', on the News page: its date, its title linking to its page,
 * its byline, and its content.  A long post shows only its opening, with a
 * link to read the rest.
 *
 * As a 'page', on its own: a link back to the News page, its title, its
 * byline, and all of its content.
 *
 * Raw HTML in the Markdown is shown as text rather than rendered, and links
 * are limited to safe protocols (react-markdown's defaults).
 *
 * @param {Object} props
 * @param {string} props.slug The post's slug.
 * @param {string} [props.variant='entry'] 'entry' or 'page'.
 * @param {Object} [props.authorPhotos] The paths in public/ of authors'
 * photos, by their names, matched as getAuthorPhotoPath() does.
 * @param {boolean} [props.showEditButton] Give site admins an Edit Post
 * button, which opens the post in NewsForm.
 *
 * @returns {JSX.Element}
 */
const NewsPost = function({ slug, variant, authorPhotos, showEditButton }) {
    const currentUser = useSelector((state) => state.authentication.currentUser)
    const canAdminSite = can(currentUser, Actions.admin, Entities.Site)

    const [ news, request ] = useNews(slug)

    const location = useLocation()
    const publicUrl = usePublicUrl()

    const isPage = variant === 'page'

    if ( news === null ) {
        return ( <Error404 /> )
    }

    if ( news === undefined ) {
        if ( request?.state === 'failed' ) {
            return ( <RequestErrorContent message="Attempt to retrieve news post" request={request} /> )
        }

        return ( <Spinner /> )
    }

    const path = `/about/news/${encodeURIComponent(news.slug)}`
    const titleId = `news-post-${news.slug}`
    const photoPath = getAuthorPhotoPath(authorPhotos, news.author)
    const photo = photoPath ? publicUrl(photoPath) : null

    const editButton = showEditButton === true && canAdminSite && (
        <div className="news-post__controls">
            <Button href={`/admin/news/${encodeURIComponent(news.slug)}/edit?origin=${encodeURIComponent(location.pathname + location.search)}`}>
                <PencilIcon /> Edit Post
            </Button>
        </div>
    )

    if ( isPage ) {
        return (
            <article className="news-post news-post--page" aria-labelledby={titleId}>
                <Link className="news-post__back" to="/about/news"><ArrowLeftIcon aria-hidden="true" />All news</Link>
                <h1 id={titleId} className="news-post__title">{ news.title }</h1>
                <NewsPostByline news={news} photo={photo} showDate={true} />
                { editButton }
                <div className="news-post__body">
                    <ReactMarkdown components={pageComponents}>{ news.content }</ReactMarkdown>
                </div>
            </article>
        )
    }

    const isLong = isLongNewsPost(news.content)

    return (
        <article className="news-post news-post--entry" aria-labelledby={titleId}>
            <p className="news-post__date">
                <time dateTime={getNewsDateTime(news.date)}>{ formatNewsDate(news.date) }</time>
            </p>
            <h2 id={titleId} className="news-post__title"><Link to={path}>{ news.title }</Link></h2>
            <NewsPostByline news={news} photo={photo} showDate={false} />
            { editButton }
            <div className={`news-post__body ${ isLong ? 'news-post__body--excerpt' : '' }`}>
                <ReactMarkdown components={entryComponents}>{ isLong ? getNewsExcerpt(news.content) : news.content }</ReactMarkdown>
            </div>
            { isLong && (
                <p className="news-post__keep-reading">
                    <Link to={path}>
                        Keep reading<span className="news-post__visually-hidden">: { news.title }</span>
                        <ArrowRightIcon aria-hidden="true" />
                    </Link>
                </p>
            )}
        </article>
    )
}

export default NewsPost
