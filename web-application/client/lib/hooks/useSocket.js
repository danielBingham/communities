import { useEffect, useState, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'

import logger from '/logger'

import { connect, disconnect } from '/state/socket'

/**
 * Keep the WebSocket open while someone is logged in and the app is active,
 * opening it again, with a growing delay, whenever it closes.
 *
 * The server closes it when its session ends.  When the session was replaced
 * with a new one (setting up Multifactor Authentication does that), it can
 * close before the response with the new one arrives, and retrying is what
 * reconnects with it.
 *
 * @returns {boolean} Whether it's connected.
 */
export const useSocket = function() {
    const currentUser = useSelector((state) => state.authentication.currentUser) 

    const isActive = useSelector((state) => state.system.isActive)
    const isConnected = useSelector((state) => state.socket.isConnected)
    const inProgress = useSelector((state) => state.socket.inProgress)

    const retryTimeout = useRef(null)

    const [delay, setDelay] = useState(125)

    const dispatch = useDispatch()

    useEffect(function() {
        if ( currentUser && isActive 
                && ! isConnected && ! inProgress  
                && retryTimeout.current === null) 
        {
            retryTimeout.current = setTimeout(() => {
                dispatch(connect())
                retryTimeout.current = null
            }, delay)
            setDelay(delay * 1.25)

            return () => {
                if ( retryTimeout.current !== null ) {
                    clearTimeout(retryTimeout.current)
                    // Otherwise we'd never schedule another.
                    retryTimeout.current = null
                }
                if ( isConnected || inProgress ) {
                    dispatch(disconnect())
                }
            }
        } else if ( isConnected ) {
            // Reset the delay once we've successfully connected.
            setDelay(125)
        } else if ( ( ! currentUser || ! isActive ) 
            && ( isConnected || inProgress ) ) 
        {
            if ( retryTimeout.current !== null ) {
                clearTimeout(retryTimeout.current)
                retryTimeout.current = null
            }
            dispatch(disconnect())
        }
    }, [ currentUser, isConnected, inProgress, isActive ])

    return isConnected
}
