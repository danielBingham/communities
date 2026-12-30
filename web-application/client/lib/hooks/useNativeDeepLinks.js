import { useEffect } from 'react'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'

import { Capacitor } from '@capacitor/core'
import { App } from '@capacitor/app'

import logger from '/logger'

import { isLinkable } from '/lib/links'

/**
 * In the native apps, show the page for a link to Communities that opened the
 * app, whether it launched the app or brought it back from the background.
 *
 * @returns {void}
 */
export const useNativeDeepLinks = function() {
    const host = useSelector((state) => state.system.host)

    const navigate = useNavigate()

    useEffect(() => {
        let listener = null

        if ( Capacitor.getPlatform() === 'ios' || Capacitor.getPlatform() === 'android' ) {
            listener = App.addListener('appUrlOpen', (event) => {
                if ( ! isLinkable(event.url, host) ) {
                    logger.warn(`Ignoring a link to the app that isn't to a page.`)
                    return
                }

                const url = new URL(event.url)
                const path = url.pathname + url.search + url.hash
                navigate(path)
            })
        }

        // Only remove our own listener.  Other hooks listen to the App plugin
        // too, and App.removeAllListeners() would remove theirs.
        return () => {
            listener?.then((handle) => handle.remove()).catch((error) => {
                logger.error(`Failed to remove the deep link listener: `, error)
            })
        }
    }, [])

}
