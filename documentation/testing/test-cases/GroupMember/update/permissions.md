## [Update GroupMember](documentation/testing/test-cases/GroupMember/update/permissions.md)

Cases covering GroupMember updates: accepting invitations, approving and
rejecting requests, banning and un-banning, and changing roles.

### Permissions

#### Pre-requisites

- [ ] A Public Group, Public Group, has been created.
    - [ ] The following subgroups of Public Group have been created:
        - [ ] A Public Group named Public - Public Group
        - [ ] A Private Group named Public - Private Group
        - [ ] A Hidden Group named Public - Hidden Group
- [ ] A Private Group, Private Group, has been created.
    - [ ] The following subgroups of Private Group have been created:
        - [ ] An Open Group named Private - Open Group
        - [ ] A Private Group named Private - Private Group
        - [ ] A Hidden Group named Private - Hidden Group
- [ ] A Hidden Group, Hidden Group, has been created.
    - [ ] The following subgroups of Hidden Group have been created:
        - [ ] An Open Group named Hidden - Open Group
        - [ ] A Private Group named Hidden - Private Group
        - [ ] A Hidden Group named Hidden - Hidden Group

- [ ] User1 has been created and added as an admin of each group.
- [ ] User2 has been created and added as a moderator of each group.
- [ ] User3 has been created and added as a member of each group.

- [ ] User4 has been created and added as an admin only of the top level groups.
- [ ] User5 has been created an added as a moderator only of the top level groups.
- [ ] User6 has been created and added as a member only of the top level groups.

- [ ] User7 has been created and is a non-member of all groups.
- [ ] User8 has been created, has a pending invitation to each group, and has not accepted.
- [ ] User9 has been created and has been banned from each group.
- [ ] A site moderator has been created.

#### Permissions on Open groups

- [ ] A Group Moderator **can** update a 'member' row. (covered: integration)
- [ ] A Group Admin **can** update a 'moderator' row. (covered: integration)
- [ ] A user **can** update their own row. (covered: integration)
- [ ] A site moderator **can** update a 'member' row. (covered: integration)
- [ ] A Group Moderator **cannot** update another moderator's row. (covered: integration)
- [ ] A Group Moderator **cannot** update an admin's row. (covered: integration)
- [ ] A Group Admin **cannot** update another admin's row. (covered: integration)
- [ ] A site moderator **cannot** update an admin's row. (covered: integration)
- [ ] A plain Member **cannot** update another member's row. (covered: integration)
- [ ] A non-member **cannot** update a member's row. (covered: integration)
- [ ] A banned member **cannot** update anyone's row, and is told the group is not found. (covered: integration)
- [ ] A banned member **cannot** update their own row, and is told the group is not found. (covered: integration)

#### Permissions on Private groups

- [ ] A Group Moderator **can** update a 'member' row. (covered: integration)
- [ ] A non-member **cannot** update a member's row, and is told it is forbidden rather than not found. (covered: integration)

#### Permissions on Hidden groups

- [ ] A Group Moderator **can** update a 'member' row. (covered: integration)
- [ ] A non-member **cannot** update a member's row, and is told it is not found rather than forbidden. (covered: integration)

#### Permissions on Subgroups

- [ ] A Parent Group Admin **can** update a child 'member' row. (covered: integration)
- [ ] A Parent Group Moderator **cannot** update a child 'member' row. (covered: integration)
- [ ] A Parent Group Member **cannot** update a child 'member' row. (covered: integration)

#### Status transitions from 'pending-invited'

- [ ] The invited user **can** accept by setting status to 'member'. (covered: integration)
- [ ] The invited user **cannot** set their status to 'banned'. (covered: integration)
- [ ] The invited user **cannot** set their status to 'pending-requested'. (covered: integration)
- [ ] A Group Moderator **cannot** accept on the invitee's behalf. (covered: integration)
- [ ] A Group Moderator **cannot** ban a pending invitee. (covered: integration)
- [ ] A Group Moderator **can** resubmit a no-op status of 'pending-invited'. (covered: integration)

#### Status transitions from 'pending-requested'

- [ ] A Group Moderator **can** accept a request by setting status to 'member'. (covered: integration)
- [ ] A Group Moderator **can** reject a request by setting status to 'banned'. (covered: integration)
- [ ] A Group Moderator **cannot** set a requester to 'pending-invited'. (covered: integration)
- [ ] The requester **cannot** approve their own request. (covered: integration)
- [ ] The requester **can** resubmit a no-op status of 'pending-requested'. (covered: integration)

#### Status transitions from 'member'

- [ ] A Group Moderator **can** ban a confirmed member. (covered: integration)
- [ ] A Group Moderator **cannot** ban a member whose role is 'moderator'. (covered: integration)
- [ ] A Group Moderator **cannot** move a confirmed member to 'pending-invited'. (covered: integration)
- [ ] A confirmed member **cannot** ban themselves. (covered: integration)
- [ ] A member **can** resubmit a no-op status of 'member'. (covered: integration)

#### Status transitions from 'banned'

- [ ] A Group Moderator **can** un-ban a member by setting status to 'member'. (covered: integration)
- [ ] A Group Moderator **cannot** move a banned member to 'pending-invited'. (covered: integration)
- [ ] A Group Moderator **can** resubmit a no-op status of 'banned'. (covered: integration)

#### Role transitions

- [ ] A Group Admin **can** promote a member to 'moderator'. (covered: integration)
- [ ] A Group Admin **can** promote a member to 'admin'. (covered: integration)
- [ ] A Group Moderator **cannot** promote a member to 'moderator'. (covered: integration)
- [ ] A Group Admin **can** demote a moderator to 'member'. (covered: integration)
- [ ] A moderator **can** demote themselves to 'member'. (covered: integration)
- [ ] A moderator **cannot** promote themselves to 'admin'. (covered: integration)
- [ ] An admin **cannot** change their own role. (covered: integration)
- [ ] An admin **can** resubmit a no-op role of 'admin'. (covered: integration)
- [ ] A member **can** resubmit a no-op role of 'member'. (covered: integration)
