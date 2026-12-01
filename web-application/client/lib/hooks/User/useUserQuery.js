import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useSearchParams } from 'react-router-dom'

import { useRequest } from '/lib/hooks/useRequest'

import { getUsers, clearUserQuery } from '/state/User'

/**
 * Query users, with the page, search terms and sort from the URL's search
 * parameters merged into `queryParameters`, and keep the result in the store
 * until the component unmounts.
 *
 * @param {Object} [queryParameters] The query's fixed parameters, such as
 * `admin: true`.  A `sort` here is the default, which the URL's `sort`
 * overrides; without either, users are sorted 'newest' first.
 *
 * @returns {Array} `[ query, request, resetRequest ]`: the query's result
 * (`{ meta, list }`) or null until it arrives, the request, and a function
 * that resets it.
 */
export const useUserQuery = function(queryParameters) {
    const params = queryParameters ? queryParameters : {}
    const [ searchParams, setSearchParams ] = useSearchParams()

    params.page = searchParams.get('page') || 1

    if ( searchParams.get('q') ) {
        params.name = searchParams.get('q')
    }
    if ( searchParams.get('name') ) {
        params.name = searchParams.get('name')
    }
    if ( searchParams.get('username') ) {
        params.username = searchParams.get('username')
    }
    if ( searchParams.get('email') ) {
        params.email = searchParams.get('email')
    }

    params.sort = searchParams.get('sort') || params.sort || 'newest'

    // TODO TECHDEBT The order of items in an object is not guaranteed, so just
    // because the params objects are the same does not mean the generated keys are the
    // same.  We'll probably want a solution for this at some point.
    const key = JSON.stringify(params)

    const query = useSelector((state) => key in state.User.queries ? state.User.queries[key] : null)

    const [ request, makeRequest, resetRequest ] = useRequest()

    const dispatch = useDispatch()
    useEffect(() => {
        if ( query === null && request === null ) {
            makeRequest(getUsers(key, params)) 
        }

        return () => {
            if ( query !== null && request !== null && request.state === 'fulfilled' ) {
                dispatch(clearUserQuery({ name: key }))
                resetRequest()
            }
        }
    }, [ key, query, request ])

    return [query, request, resetRequest]
}


