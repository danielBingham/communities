import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

import { getHashId } from '/lib/links'

/**
 * When the page's address changes, scroll to the part of the page its hash
 * points to, or to the top if it doesn't have one.  If there's nothing on the
 * page with the hash's id, leave the page where it is: it could be something
 * that's still loading, and scrolls to itself once it has (see PostComment).
 *
 * @returns {null}
 */
export const useScrollRestoration = function() {
    const location = useLocation()

    useEffect(() => {
        const id = getHashId(location.hash)
        if ( id === '' ) {
            window.scrollTo(0,0) 
        } else {
            document.getElementById(id)?.scrollIntoView(true)
        }
    }, [ location ])

    return null 
}
