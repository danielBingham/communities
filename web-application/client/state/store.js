import { configureStore } from '@reduxjs/toolkit'
import { combineReducers } from 'redux'

import logger from '/logger'

import adminReducer from './admin'
import authenticationReducer from './authentication'
import BlocklistReducer from './Blocklist'
import CommentReactionReducer from './CommentReaction'
import ContributionReducer from './Contribution'
import eventsSliceReducer, { subscribe, unsubscribe, confirmSubscription, confirmUnsubscription, clearSubscriptions } from './events'
import featuresReducer from './features'
import FileReducer from './File'
import GroupReducer from './Group'
import GroupMemberReducer from './GroupMember'
import GroupModerationReducer from './GroupModeration'
import GroupSubscriptionReducer from './GroupSubscription'
import historyReducer from './history'
import jobsReducer, { handleJobEvent } from './jobs'
import notificationsReducer, { handleNotificationEvent } from './notifications'
import LinkPreviewReducer from './LinkPreview'
import MutualsReducer from './Mutuals'
import NewsReducer from './News'
import PostReducer from './Post'
import PostCommentReducer from './PostComment'
import PostReactionReducer from './PostReaction'
import PostSubscriptionReducer from './PostSubscription'
import requestsReducer from './requests'
import tokensReducer from './tokens'
import SiteModerationReducer from './SiteModeration'
import systemReducer from './system'
import socketReducer, { connect, disconnect, open, close } from './socket'
import UserReducer from './User'
import UserRelationshipReducer from './UserRelationship'

import Socket, { SocketError } from '/lib/Socket' 

const reducers = combineReducers({
    admin: adminReducer,
    authentication: authenticationReducer,
    Blocklist: BlocklistReducer,
    CommentReaction: CommentReactionReducer,
    Contribution: ContributionReducer,
    events: eventsSliceReducer,
    features: featuresReducer,
    File: FileReducer,
    Group: GroupReducer,
    GroupMember: GroupMemberReducer,
    GroupModeration: GroupModerationReducer,
    GroupSubscription: GroupSubscriptionReducer,
    history: historyReducer,
    jobs: jobsReducer,
    notifications: notificationsReducer,
    LinkPreview: LinkPreviewReducer,
    Mutuals: MutualsReducer,
    News: NewsReducer,
    Post: PostReducer,
    PostComment: PostCommentReducer,
    PostReaction: PostReactionReducer,
    PostSubscription: PostSubscriptionReducer,
    requests: requestsReducer,
    tokens: tokensReducer,
    User: UserReducer,
    UserRelationship: UserRelationshipReducer,
    SiteModeration: SiteModerationReducer,
    socket: socketReducer,
    system: systemReducer
})

const rootReducer = function(state, action) {
    if (action.type === 'system/reset') {
        state = undefined
    }
    return reducers(state,action)
}


// Wire up the WebSocket.
const rootSocket = new Socket()
export const createSocketMiddleware = function(socket) {
    return function({ dispatch, getState }) {
        return function(next) {
            return function(action) {
                const state = getState()
                const currentUser = state.authentication.currentUser

                if ( action.type === connect.type ) {
                    logger.verbose(`Store:: Attempting socket connection...`)
                    socket.connect(state.system.configuration.wsHost)

                    /**********************************************************
                     * Open Connection Handler
                     **********************************************************/
                    socket.on('open', () => { 
                        dispatch(open()) 
                    })

                    socket.on('message', (event) => {
                        if ( event.action === 'confirmSubscription' ) {
                            dispatch(confirmSubscription({ entity: event.entity, action: event.context.action }))
                        } else if ( event.action === 'confirmUnsubscription' ) {
                            dispatch(confirmUnsubscription({ entity: event.entity, action: event.context.action }))
                        } else if ( event.entity === 'Notification' ) {
                            dispatch(handleNotificationEvent(event))
                        } else if ( event.entity === 'Job' ) {
                            dispatch(handleJobEvent(event))
                        }
                    })

                    socket.on('close', () => { 
                        dispatch(clearSubscriptions())
                        dispatch(close()) 
                    })

                } else if ( action.type === subscribe.type ) {
                    if ( socket.isOpen() ) {
                        const event = {
                            entity: action.payload.entity,
                            audience: currentUser?.id,
                            action: 'subscribe',
                            context: {
                                ...action.payload.context,
                                action: action.payload.action

                            }
                        }
                        socket.send(event)
                    } else {
                        // If the socket is closed, then we need to clear the
                        // subscriptions.
                        dispatch(clearSubscriptions())
                    }
                } else if ( action.type === unsubscribe.type ) {
                    // If the socket isn't open, then we don't need to do
                    // anything.
                    if ( socket.isOpen() ) {
                        const event = {
                            entity: action.payload.entity,
                            audience: currentUser?.id,
                            action: 'unsubscribe',
                            // The server needs the whole context the client
                            // subscribed with, to know which Job, say.
                            context: {
                                ...action.payload.context,
                                action: action.payload.action
                            }
                        }
                        socket.send(event)
                    }
                } else if ( action.type === disconnect.type ) {
                    logger.verbose(`Store:: Attempting socket disconnection...`)
                    dispatch(clearSubscriptions())
                    socket.disconnect() 
                }
                return next(action)
            }
        }
    }
}

export default configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(createSocketMiddleware(rootSocket))
})
