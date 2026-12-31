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

import logger from '/logger'

import { useLinkPreview } from '/lib/hooks/LinkPreview'
import { isLinkable } from '/lib/links'

import File from '/components/files/File'
import Image from '/components/ui/Image'
import Spinner from '/components/Spinner'

import './LinkPreview.css'

const LinkPreview = function({ id }) {

    const configuration = useSelector((state) => state.system.configuration)
    const host = useSelector((state) => state.system.host)
    const [ linkPreview, request ] = useLinkPreview(id)

    if ( linkPreview === undefined ) {
        return null
    } else if ( linkPreview === null && request?.state === 'pending' ) {
        return (
            <div className="link-preview">
                <Spinner />
            </div>
        )
    } else if ( linkPreview === null ) {
        return null
    }

    let description = linkPreview.description
    if ( description.length > 300 ) {
        description = description.substring(0,300) + '...'
    }

    // Handle youtube videos.
    const url = new URL(linkPreview.url)
    if ( url.host == 'www.youtube.com' || url.host == 'youtube.com' || url.host == 'youtu.be' ) {
        let videoId = ''
        if ( url.host === 'www.youtube.com' || url.host === 'youtube.com' ) {
            let firstSegment = url.pathname.split('/')[1]
            if ( firstSegment == 'watch' ) {
                const searchParams = url.searchParams
                videoId = searchParams.get("v")
            }
        } else if ( url.host == 'youtu.be' ) {
            videoId = url.pathname.split('/')[1]
        }

        if ( videoId !== '' ) {
            return (
                <div className="link-preview">
                    <iframe
                        src={`https://www.youtube.com/embed/${encodeURIComponent(videoId)}`}
                        allow="encrypted-media"
                        allowFullScreen
                        title="youtube video"
                    />
                </div>
            )
        }
    }

    if ( isLinkable(linkPreview.url, host) ) {
        return (
            <div className="link-preview">
                <a target="_blank" href={linkPreview.url}>
                    { linkPreview.fileId !== null && <File id={linkPreview.fileId} width={650} type="image" /> }
                    { linkPreview.fileId === null && linkPreview.imageUrl && <Image src={linkPreview.imageUrl} /> }
                    <div className="link-preview__details">
                        <div className="link-preview__site">{linkPreview.siteName}</div>
                        <h2 className="link-preview__title">{linkPreview.title}</h2>
                        <div className="link-preview__description">{description}</div>
                    </div>
                </a>
            </div>
        )
    }

    // If the content isn't linkable, then don't show the preview.
    logger.error(`Unlinkable content: ${linkPreview.url}`)
    return null




}

export default LinkPreview
