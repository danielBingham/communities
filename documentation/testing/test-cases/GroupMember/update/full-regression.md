## [Update GroupMember](documentation/testing/test-cases/GroupMember/update/full-regression.md)

Cases covering GroupMember updates: accepting invitations, approving and
rejecting requests, banning and un-banning, and changing roles.

### [Smoke Test](documentation/testing/test-cases/GroupMember/update/smoke-test.md)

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

- [ ] A Private Group, Request Group, has been created, and User7 has asked to
      join it.

#### Cases

- [ ] As a group moderator, the members interface only offers actions I am allowed to take. (covered: e2e)
    - As User2, a group moderator:
        - Open Public Group -> Members and open the actions menu for a plain member.
            - **Confirm "Ban Member" and "Remove Member" are offered.**
            - **Confirm "Promote to Admin" is *not* offered.**
        - Open the actions menu for an admin.
            - **Confirm no destructive actions are offered.**

- [ ] As a group admin, banning a member is confirmed before it takes effect. (covered: e2e)
    - As User1:
        - Ban a member from Public Group.
            - **Confirm a confirmation prompt is shown.**
        - Cancel the prompt.
            - **Confirm the member is not banned.**

#### Notifications

- [ ] As a user, I'm notified when my request to join a group is accepted. (covered: e2e)
    - As User1:
        - Open Request Group -> Members -> Requests and accept User7's request.
    - As User7:
        - **Confirm a notification is received that your request to join group "Request Group" has been accepted.**
        - Open the notification.
            - **Confirm it opens Request Group, and its posts are visible.**

- [ ] As a member, I'm notified when I'm promoted to moderator, and then to admin. (covered: e2e)
    - As User1:
        - Open Public Group -> Members, open User6's menu and click "Promote to Moderator", then "Yes".
    - As User6:
        - **Confirm a notification is received that you've been promoted to "moderator" of group "Public Group".**
    - As User1:
        - Open User6's menu, click "Promote to Admin", and confirm.
            - **Confirm the app warns that you won't be able to undo this.**
    - As User6:
        - **Confirm a notification is received that you've been promoted to "admin" of group "Public Group".**

#### Unbanning and demoting

- [ ] As a group moderator, I can lift a ban from the banned list. (covered: e2e)
    - As User2:
        - Open Public Group -> Members -> Banned Users, open User9's menu and click "Unban Member".
            - **Confirm the app asks whether you're sure you want to unban User9.**
        - Click "Yes".
            - **Confirm User9 is no longer in the banned list, and is in the member list.**
    - As User9:
        - Visit Public Group.
            - **Confirm the group and its posts are visible again.**

- [ ] As a group admin, I can demote a moderator. (covered: e2e)
    - As User1:
        - Open Public Group -> Members, open User2's menu and click "Demote to Member", then "Yes".
            - **Confirm User2's role shows as member.**
    - As User2:
        - Visit Public Group and open "More".
            - **Confirm there's no "Moderation" link.**

- [ ] As a group moderator, I can resign as moderator. (covered: e2e)
    - As User5:
        - Open Public Group -> Members, open your own menu and click "Resign Moderator", then "Yes".
            - **Confirm your role shows as member.**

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
