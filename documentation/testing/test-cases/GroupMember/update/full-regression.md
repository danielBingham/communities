## [Update GroupMember](documentation/testing/test-cases/GroupMember/update/full-regression.md)

Cases covering GroupMember updates: accepting invitations, approving and
rejecting requests, banning and un-banning, and changing roles.

### [Manual Regression](documentation/testing/test-cases/GroupMember/update/manual-regression.md)

### Full Regression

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

#### Structural checks

- [ ] As an unauthenticated visitor, I cannot update a group member. (covered: integration)
    - As unauthenticated user:
        - Attempt to update a member of Public Group.
            - **Confirm the request is refused.**

- [ ] As a user, a body that doesn't match the route is rejected. (covered: integration)
    - As User2:
        - Submit an update whose body groupId does not match the route.
            - **Confirm the request is refused.**
        - Submit an update with no groupId.
            - **Confirm the request is refused.**
        - Submit an update whose body userId does not match the route.
            - **Confirm the request is refused.**
        - Submit an update with no userId.
            - **Confirm the request is refused.**
        - Submit an update with a malformed (non-UUID) userId.
            - **Confirm the request is refused.**

- [ ] As a user, updating a member that doesn't exist is not found. (covered: integration)
    - As User2:
        - Attempt to update a member of a group that doesn't exist.
            - **Confirm a not found result.**
        - Attempt to update a member that doesn't exist in an existing group.
            - **Confirm a not found result.**
        - Attempt to update a real user who is not a member of the group.
            - **Confirm a not found result.**

#### Immutable and server-only fields

- [ ] As a user, disallowed fields and out-of-enum values are rejected. (covered: integration)
    - As User2:
        - Submit an update carrying a 'createdDate' field.
            - **Confirm the request is refused.**
        - Submit an update carrying an 'updatedDate' field.
            - **Confirm the request is refused.**
        - Submit an update carrying an 'entranceAnswers' field.
            - **Confirm the request is refused.**
        - Submit an update with a null status.
            - **Confirm the request is refused.**
        - Submit an update with a null role.
            - **Confirm the request is refused.**
        - Submit an update with an out-of-enum status.
            - **Confirm the request is refused.**
        - Submit an update with an out-of-enum role.
            - **Confirm the request is refused.**
        - Submit an update carrying neither status nor role.
            - **Confirm the update is accepted as a no-op.**
        - Submit an update carrying a client-supplied 'id'.
            - **Confirm the id is ignored rather than erroring.**

#### Partial updates and combined changes

- [ ] As a group admin, partial updates leave the other field untouched. (covered: integration)
    - As User1:
        - Submit an update carrying only a role.
            - **Confirm status is left untouched.**
        - Submit an update carrying only a status.
            - **Confirm role is left untouched.**
        - Submit an update carrying both a status and a role that are each allowed.
            - **Confirm both changes are applied.**
        - Submit a role change for a banned member with no status.
            - **Confirm the role change is applied.**

### [Permissions](documentation/testing/test-cases/GroupMember/update/permissions.md)
