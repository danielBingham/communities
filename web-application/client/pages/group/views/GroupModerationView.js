import React, { useEffect } from 'react'
import { useSelector } from 'react-redux'
import { useSearchParams } from 'react-router-dom'

import can, {Actions, Entities} from '/lib/permission'

import { useRequest } from '/lib/hooks/useRequest'
import { useGroupPermissionContext } from '/lib/hooks/Group'

import { getGroupModerations } from '/state/GroupModeration'

import Post from '/components/posts/Post'
import PostCommentAwaitingGroupModeration from '/components/groups/moderation/PostCommentAwaitingGroupModeration'
import PaginationControls from '/components/PaginationControls'
import Error404 from '/components/errors/Error404'
import Card from '/components/ui/Card'
import Refresher from '/components/ui/Refresher'

import './GroupModerationView.css'

const GroupModerationView = function({ groupId }) {
    const [ searchParams, setSearchParams ] = useSearchParams()

    const [ request, makeRequest ] = useRequest()

    const currentUser = useSelector((state) => state.authentication.currentUser)

    const query = useSelector((state) => 'GroupModerationView' in state.GroupModeration.queries ? state.GroupModeration.queries['GroupModerationView']: null)
    const dictionary = useSelector((state) => state.GroupModeration.dictionary)

    const [ context, requests] = useGroupPermissionContext(currentUser, groupId)
    const group = context.group
    const currentMember = context.userMember

    const canModerateGroup = can(currentUser, Actions.moderate, Entities.Group, context)
    const canAdminGroup = can(currentUser, Actions.admin, Entities.Group, context)

    const page = searchParams.get('page') || 1

    // Fetch again whenever the page changes, so the pagination controls
    // (which only change the `page` search parameter) show the new page.
    useEffect(function() {
        makeRequest(getGroupModerations(groupId, 'GroupModerationView', { status: [ 'flagged', 'pending' ], page: page }))
    }, [ groupId, page ])

    if ( ! currentMember ) {
        if ( canAdminGroup === true ) {
            return (
                <div className="group-moderation-view">
                    <Card className="group-moderation-view__admin-non-member">
                        <p>You must join this group before you can moderate it.</p>
                    </Card>
                </div>
            )
        } else {
            return ( 
                <div className="group-moderation-view">
                    <Error404 /> 
                </div>
            ) 
        }
    }

    if ( query === null) {
        return (
            <div className="group-moderation-view">
                <div className="group-moderation-view__list">
                    <div className="group-moderation-view__header">
                        <div className="admin-moderation-view__header__explanation">Showing 0 posts</div>
                        <div className="admin-moderation-view__header__controls">
                            <Refresher onRefresh={() => reset()} />
                        </div>
                    </div>
                    <PaginationControls meta={query?.meta} />
                </div>
            </div>
        )
    }

    const moderationViews = []
    if ( query !== null ) {
        for(const moderationId of query.list) {
            const moderation = dictionary[moderationId]
            if ( moderation.status !== 'flagged' && moderation.status !== 'pending') {
                continue
            }

            if ( moderation.postId !== null && moderation.postCommentId === null) {
                moderationViews.push(
                    <div key={moderation.id} className="moderation__post">
                        <Post id={moderation.postId} />
                    </div>
                )
            } else if ( moderation.postId !== null && moderation.postCommentId !== null ) {
                moderationViews.push(<PostCommentAwaitingGroupModeration key={moderation.id} groupId={groupId} id={moderation.id} />)
            }
        }
    }

    let explanation = ''
    if ( parseInt(query.meta.count) === 0 ) {
        explanation = `Showing 0 posts`
    } else {
        const pageStart = ( query.meta.page-1) * query.meta.pageSize + 1
        const pageEnd = query.meta.count - (query.meta.page-1) * query.meta.pageSize > query.meta.pageSize ? ( query.meta.page * query.meta.pageSize ) : query.meta.count 

        explanation = `Showing ${pageStart} to ${pageEnd} of ${query.meta.count} Requests for Moderation`
    }

    return (
        <div className="group-moderation-view">
            <div className="group-moderation-view__list">
                <div className="group-moderation-view__header">
                    <div className="admin-moderation-view__header__explanation">{ explanation }</div>
                    <div className="admin-moderation-view__header__controls"></div>
                </div>
                { moderationViews }
                <PaginationControls meta={query?.meta} />
            </div>
        </div>
    )
}

export default GroupModerationView
