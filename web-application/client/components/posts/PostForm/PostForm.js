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
import { useState, useEffect } from 'react'
import { useSelector, useDispatch} from 'react-redux'
import { useNavigate } from 'react-router-dom'

import logger from '/logger'

import can, { Actions, Entities } from '/lib/permission'

import { useRequest } from '/lib/hooks/useRequest'
import { usePostDraft } from '/lib/hooks/usePostDraft'

import { useGroup, useGroupPermissionContext } from '/lib/hooks/Group'
import { useGroupMember } from '/lib/hooks/GroupMember'
import { usePost } from '/lib/hooks/Post'

import { deleteFile, removeRequest as removeFileRequest } from '/state/File'
import { removeRequest } from '/state/requests'
import { postPosts, patchPost } from '/state/Post'

import Button from '/components/ui/Button'
import Spinner from '/components/Spinner'
import AreYouSure from '/components/AreYouSure'
import Alert from '/components/ui/Alert'

import PostContent from './PostContent'
import SharedPostAttachment from './SharedPostAttachment'
import PostFileAttachments from './PostFileAttachments'
import PostLinkPreviewAttachment from './PostLinkPreviewAttachment'
import PostAttachmentControls from './PostAttachmentControls'
import PostVisibilityControl from './PostVisibilityControl'
import PostTypeControl from './PostTypeControl'

import { RequestErrorModal } from '/components/errors/RequestError'
import ErrorCard from '/components/errors/ErrorCard'
import Error404 from '/components/errors/Error404'


import './PostForm.css'

const PostForm = function({ postId, groupId, sharedPostId, origin }) {

    const currentUser = useSelector((state) => state.authentication.currentUser)

    const [post, request] = usePost(postId) 
    const [context, groupRequests] = useGroupPermissionContext(currentUser, post !== null ? post.groupId : groupId)
    const group = context.group
    const currentMember = context.userMember

    const [draft, setDraft] = usePostDraft(postId, groupId, sharedPostId)

    // TECHDEBT HACK: Using `group?.id` to prevent multiple requests from multiple calls
    // to `useGroup` and `useGroupMember`.
    const canCreateGroupPost = can(currentUser, Actions.create, Entities.GroupPost, context)

    const [postRequest, makePostRequest] = useRequest()
    const [patchRequest, makePatchRequest] = useRequest()
    const [deleteFileRequest, makeDeleteFileRequest] = useRequest()

    const uploadRequests = useSelector((state) => state.File.requests)
    const files = useSelector((state) => state.File.dictionary)
    const [ areYouSure, setAreYouSure ] = useState(false)

    // Whether each attached file is on screen, by its id: 'shown', 'failed', or
    // missing while we wait for it.
    const [ fileDisplay, setFileDisplay ] = useState({})
    const [ fileError, setFileError ] = useState(null)

    const dispatch = useDispatch()
    const navigate = useNavigate()

    /**
     * Determine whether user has changed any content in this post (or added
     * any content to this new post). 
     */
    const isDirty = function() {
        if ( postId ) {
            if ( draft.content !== post?.content ) {
                return true
            } else if ( draft.type !== post?.type ) {
                return true
            } else if ( draft.visibility !== post?.visibility ) {
                return true
            } else if ( Array.isArray(draft.files) !== Array.isArray(post.files) 
                || (Array.isArray(draft.files) && Array.isArray(post.files) && draft.files?.length !== post?.files?.length )
            ) {
                return true
            } else if ( draft.linkPreviewId !== post?.linkPreviewId ) {
                return true
            } else if ( draft.sharedPostId !== post?.sharedPostId ) {
                return true
            }
        } else {
            let defaultType = 'feed'
            let defaultVisibility = 'private'
            if ( group !== undefined && group !== null ) {
                defaultType = 'group'
                if ( group.type === 'open' ) {
                    defaultVisibility = 'public'
                }
            }

            if ( draft.content.length > 0 ) {
                return true
            } else if ( draft.type !== defaultType ) {
                return true
            } else if ( draft.visibility !== defaultVisibility ) {
                return true
            } else if ( Array.isArray(draft.files) && draft.files.length > 0 ) {
                return true
            } else if ( draft.linkPreviewId !== null ) {
                return true
            } else if ( draft.sharedPostId !== null ) {
                return true
            }
        }

        return false
    }

    const cleanupRequests = function() {
        if ( 'files' in draft && Array.isArray(draft.files) ) {
            for(const fileId of draft.files) {
                if ( fileId in uploadRequests ) {
                    dispatch(removeRequest({ id: uploadRequests[fileId].requestId }))
                    dispatch(removeFileRequest({ fileId: fileId }))
                }
            }
        }
    }

    /**
     * Find out whether we have to wait for any of the draft's files. A file has
     * to be uploaded, processed and shown in the form before it's posted, so
     * that people post what they've seen. The server refuses files that are
     * still uploading or processing too (see PostValidation).
     *
     * @returns {string|null} What to tell the user about the first file that
     * isn't ready, or null if they all are.
     */
    const validateFiles = function() {
        if ( ! Array.isArray(draft.files) ) {
            return null
        }

        const name = draft.files.length > 1 ? 'One of your files' : 'Your file'
        for(const fileId of draft.files) {
            if ( fileId === null || fileId === undefined ) {
                continue
            }

            const state = files[fileId]?.state
            if ( state === 'pending' ) {
                return `${name} is still uploading. Please wait for it to finish before posting.`
            } else if ( state === 'processing' ) {
                return `${name} is still processing. Please wait for it to finish before posting.`
            }

            // It was shown before it was posted. Don't hold up an edit to the
            // text over it.
            if ( post?.files?.includes(fileId) ) {
                continue
            }

            if ( state === 'error' ) {
                return `${name} failed to process. Please remove it before posting.`
            } else if ( fileDisplay[fileId] === 'failed' ) {
                return `${name} failed to load. Please remove it and try again.`
            } else if ( fileDisplay[fileId] !== 'shown' ) {
                return `${name} is still loading. Please wait for it to finish before posting.`
            }
        }

        return null
    }

    const submit = function() {
        const error = validateFiles()
        setFileError(error)
        if ( error !== null ) {
            return
        }

        const newPost = {
            type: draft.type, 
            visibility: draft.visibility,
            userId: currentUser.id,
            files: draft.files,
            linkPreviewId: draft.linkPreviewId,
            sharedPostId: draft.sharedPostId,
            content: draft.content
        }

        if ( groupId ) {
            newPost.type = 'group'
            newPost.groupId = groupId
        }

        cleanupRequests()

        if ( ! postId ) {
            makePostRequest(postPosts(newPost))
        } else { 
            newPost.id = postId
            makePatchRequest(patchPost(newPost))
        }
    }

    /**
     * Execute the canceling of the edit.
     */
    const cancel = function() {
        // If this is a draft edit and we have added files to the draft that
        // are not included in the post, then we need to delete them to clean
        // them up.
        if ( 'files' in draft && Array.isArray(draft.files) 
            && post?.files && Array.isArray(post.files) 
        ) {
            for(const fileId of draft.files) {
                if ( ! post.files.includes(fileId) ) {
                    makeDeleteFileRequest(deleteFile(fileId))
                }
            }
        }

        // Otherwise if this is a draft, then we just need to delete all the
        // draft files.
        if ( 'files' in draft && Array.isArray(draft.files)
            && ( postId === undefined || postId === null)
        ) { 
            for(const fileId of draft.files) {
                makeDeleteFileRequest(deleteFile(fileId))
            }
        }

        cleanupRequests()

        setAreYouSure(false)
        setDraft(null) 
        navigate(origin)
    }


    /**
     * Handle the cancel button being pressed.
     */
    const handleCancel = function() {
        if ( isDirty() ) {
            setAreYouSure(true)
        } else {
            cancel()
        }
    }

    useEffect(function() {
        if (postRequest && postRequest.state == 'fulfilled') {
            setDraft(null)
            navigate(origin)
        }
    }, [ group, postRequest ])

    useEffect(function() {
        if (patchRequest && patchRequest.state == 'fulfilled') {
            setDraft(null) 
            if ( group ) {
                navigate(`/group/${group.slug}/${patchRequest.response.body.entity.id}`)
            } else {
                navigate(`/${currentUser.username}/${patchRequest.response.body.entity.id}`)
            }
        }
    }, [ patchRequest ])

    if ( request?.state === 'pending' || groupRequests.hasPending()) {
        return (  <Spinner /> )
    }

    // Don't show the form if they don't have permission to post in this Group.
    if ((groupId !== undefined && groupId !== null) || (post?.groupId !== undefined && post?.groupId !== null))
    {
        if ( group === null ) {
            return (
                <Error404 />
            )
        } else if ( group === undefined || currentMember === undefined ) {
            return (
                <Spinner />
            )
        } else if (currentMember !== undefined && canCreateGroupPost !== true) {
            logger.warn(`### PostForm:: No permission to post in Group.`)
            return (
                <ErrorCard href={`/group/${group.slug}`}><p>You don't have permission to post in { group.title }.</p></ErrorCard>
            )
        }
    }

    return (
        <div className="post-form">
            <PostContent postId={postId} groupId={groupId} sharedPostId={sharedPostId} />
            <div className="attachments">
                <SharedPostAttachment postId={postId} groupId={groupId} sharedPostId={sharedPostId} />
                <PostLinkPreviewAttachment postId={postId} groupId={groupId} sharedPostId={sharedPostId} />
                <PostFileAttachments
                    postId={postId}
                    groupId={groupId}
                    sharedPostId={sharedPostId}
                    onLoad={(fileId) => setFileDisplay((display) => ({ ...display, [fileId]: 'shown' }))}
                    onError={(fileId) => setFileDisplay((display) => ({ ...display, [fileId]: 'failed' }))}
                />
            </div>
            <div className="post-form__controls">
                <div className="post-form__controls__attachments">
                    <PostAttachmentControls postId={postId} groupId={groupId} sharedPostId={sharedPostId} />
                </div>
                <div className="post-form__controls__visibility">
                    <PostTypeControl postId={postId} groupId={groupId} sharedPostId={sharedPostId} />
                    <PostVisibilityControl postId={postId} groupId={groupId} sharedPostId={sharedPostId} />
                </div>
            </div>
            <div className="buttons">
                <Button onClick={() => handleCancel()}>Cancel</Button>
                <Button type="primary" onClick={() => submit()}>{ postId ? 'Edit Post' : 'Post' }</Button>
            </div>
            <AreYouSure 
                isVisible={areYouSure} 
                cancelLabel="Keep Editing"
                executeLabel={ postId ? "Discard Edits" : "Discard Post" }
                execute={cancel} 
                cancel={() => setAreYouSure(false)}
            >
                <p>Are you sure you want to discard your { postId ? "edits" : "post" }?</p>
            </AreYouSure>
            { fileError !== null && <Alert key={fileError} type="error" timeout={5000} onClear={() => setFileError(null)}>{ fileError }</Alert> }
            <RequestErrorModal message="Attempt to post" request={postRequest} />
            <RequestErrorModal message="Attempt to edit post" request={patchRequest} />
        </div>
    )
}

export default PostForm
