import { useSelector } from 'react-redux'

import { useUserQuery } from '/lib/hooks/User'
import { useFeature } from '/lib/hooks/feature'

import PaginationControls from '/components/PaginationControls'
import { Table, TableHeader, TableCell } from '/components/ui/Table'
import { SearchControl } from '/components/ui/List'
import { RequestErrorModal } from '/components/errors/RequestError'
import Spinner from '/components/Spinner'

import UserAdminTableRow from './UserAdminTableRow'

import './UserAdminTable.css'

const UserAdminTable = function() {

    const dictionary = useSelector((state) => state.User.dictionary)
    // With activity tracking, the most recently active users come first: they're
    // the ones moderation is most likely to be about.
    const hasActivityTracking = useFeature('feat-292-mau-tracking')
    const [ query, request ] = useUserQuery({ admin: true, sort: hasActivityTracking ? 'active' : 'newest' })

    const userRows = []
    if ( query !== null ) {
        for(const userId of query.list ) {
            const user = dictionary[userId]
            userRows.push(<UserAdminTableRow key={user.id} user={user} showActiveDate={hasActivityTracking} />)
        }
    }

    let explanation = ''
    if ( query === null || query === undefined || query?.meta?.count == 0 ) {
        explanation = `Showing 0 users`
    } else {
        const pageStart = ( query.meta.page-1) * query.meta.pageSize + 1
        const pageEnd = query.meta.count - (query.meta.page-1) * query.meta.pageSize > query.meta.pageSize ? ( query.meta.page * query.meta.pageSize ) : query.meta.count 

        explanation = `Showing ${pageStart} to ${pageEnd} of ${query.meta.count} Users`
    }

    return (
        <div className="user-admin-table">
            <div className="user-admin-header">
                <div className="user-admin-header__explanation">{explanation}</div>
                <div className="user-admin-header__controls">
                    <div> <SearchControl entity="People" fields={{ name: 'Name', username: 'Username', email: 'Email' }} defaultField="name" /></div>
                </div>
            </div>
            <Table className="user-admin-table__table">
                <TableHeader className="user-admin-table__header">
                    <TableCell>ID</TableCell>
                    <TableCell>Name</TableCell> 
                    <TableCell>Username</TableCell> 
                    <TableCell>Email</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Role</TableCell>
                    { hasActivityTracking && <TableCell>Last Active</TableCell> }
                    <TableCell>Last Login Attempt</TableCell>
                    <TableCell>Joined</TableCell>
                    <TableCell></TableCell>
                </TableHeader>
                { userRows }
            </Table>
            <PaginationControls meta={query?.meta} />
            <RequestErrorModal message="Getting Users" request={request} />
        </div>
    )

}

export default UserAdminTable
