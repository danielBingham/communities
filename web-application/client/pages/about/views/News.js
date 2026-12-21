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

import { useParams, Link } from 'react-router-dom'

import { useNewsQuery } from '/lib/hooks/News'

import AboutMasthead from '/components/about/AboutMasthead'
import AboutPager from '/components/about/AboutPager'
import NewsPost from '/components/about/NewsPost'
import Spinner from '/components/Spinner'
import { RequestErrorContent } from '/components/errors/RequestError'

import { FOUNDER, ADVISORY_BOARD } from './TeamContent'

import './News.css'

/**
 * The people who write News posts: the people on the Team page.  NewsForm
 * offers them as a post's author, and their photos go in the bylines of the
 * posts they write.
 */
export const NEWS_AUTHORS = [ FOUNDER, ...ADVISORY_BOARD ]

/**
 * The paths of the authors' photos, by name, for their posts' bylines.
 * These are the small square photos in public/about/team, which are named by
 * each person's id.
 */
export const AUTHOR_PHOTOS = Object.fromEntries(
    NEWS_AUTHORS.map((person) => [ person.name, `/about/team/${person.id}.jpg` ])
)

/**
 * A page of News posts, newest first, with the page from `?page=`.
 *
 * @returns {JSX.Element}
 */
const NewsList = function() {
    const [ query, request ] = useNewsQuery()

    let content = null
    if ( query !== null && query !== undefined ) {
        if ( query.list.length > 0 ) {
            content = query.list.map((slug) => (
                <NewsPost key={slug} slug={slug} variant="entry" authorPhotos={AUTHOR_PHOTOS} />
            ))
        } else if ( query.meta?.count > 0 ) {
            content = (
                <p className="news-view__empty">
                    There's no news on this page. <Link to="/about/news">See the latest news.</Link>
                </p>
            )
        } else {
            content = ( <p className="news-view__empty">There's no news yet.</p> )
        }
    } else if ( request?.state === 'failed' ) {
        content = ( <RequestErrorContent message="Attempt to retrieve news" request={request} /> )
    } else {
        content = ( <Spinner /> )
    }

    return (
        <div className="news-view">
            <AboutMasthead headingId="news-heading" title="News" subtitle="from the people building Communities" />
            <div className="news-view__stream">
                { content }
                { query?.meta && query.list.length > 0 && (
                    <AboutPager
                        page={query.meta.page}
                        numberOfPages={query.meta.numberOfPages}
                        label="Pages of news"
                        previousText="Newer"
                        nextText="Older"
                    />
                )}
            </div>
        </div>
    )
}

/**
 * The News page: a page of posts, or one post on its own page, at
 * /about/news/:url.
 *
 * @returns {JSX.Element}
 */
const News = function() {
    const { url } = useParams()

    if ( url !== undefined && url !== null ) {
        return (
            <div className="news-view">
                <AboutMasthead size="slim" />
                <div className="news-view__article">
                    <NewsPost slug={url} variant="page" authorPhotos={AUTHOR_PHOTOS} showEditButton={true} />
                </div>
            </div>
        )
    }

    return ( <NewsList /> )
}

export default News
