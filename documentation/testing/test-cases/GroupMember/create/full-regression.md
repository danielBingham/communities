## [Create GroupMember](documentation/testing/test-cases/GroupMember/create/full-regression.md)

Cases covering GroupMember creation: joining a group, requesting membership,
and inviting others to join.

Accepting, rejecting and banning are status transitions and are covered in
[Update GroupMember](documentation/testing/test-cases/GroupMember/update/).

### [Manual Regression](documentation/testing/test-cases/GroupMember/create/manual-regression.md)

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

#### Basics

- [ ] As an unauthenticated visitor, I cannot add a group member. (covered: integration)
    - As unauthenticated user:
        - Attempt to join Public Group.
            - **Confirm the request is refused.**

- [ ] As a user, a malformed or missing group is rejected. (covered: integration)
    - As User7:
        - Submit a join whose body groupId does not match the route.
            - **Confirm the request is refused.**
        - Attempt to join a group that doesn't exist.
            - **Confirm a not found result.**

- [ ] As an existing member, joining again is refused as a conflict. (covered: integration)
    - As User3:
        - Attempt to join Public Group again.
            - **Confirm the request is refused as a conflict.**

#### Field presence and format

- [ ] As a user, disallowed and malformed fields are rejected. (covered: integration)
    - As User2, a group moderator:
        - Submit an invitation carrying a 'createdDate' field.
            - **Confirm the request is refused.**
        - Submit an invitation carrying an 'updatedDate' field.
            - **Confirm the request is refused.**
        - Submit an invitation carrying an 'entranceAnswers' field.
            - **Confirm the request is refused.**
        - Submit an invitation with no 'status'.
            - **Confirm the request is refused.**
        - Submit an invitation with no 'userId'.
            - **Confirm the request is refused.**
        - Submit an invitation with an out-of-enum 'status' value.
            - **Confirm the request is refused.**
        - Submit an invitation with an out-of-enum 'role' value.
            - **Confirm the request is refused.**
        - Submit an invitation with a well-formed but non-existent userId.
            - **Confirm the request is refused as userId not found.**
        - Submit an invitation with a malformed (non-UUID) userId.
            - **Confirm the request is refused as userId invalid.**

#### Status and role rules by group type

- [ ] As a user, self-joins and invitations must carry the right status and role. (covered: integration)
    - As User7, self-joining an OPEN group:
        - Submit with status 'pending-invited'.
            - **Confirm the request is refused as an invalid status.**
        - Submit with status 'pending-requested'.
            - **Confirm the request is refused as an invalid status.**
        - Submit with role 'moderator'.
            - **Confirm the request is refused as an invalid role.**
        - Submit with role 'admin'.
            - **Confirm the request is refused as an invalid role.**
    - As User2, inviting to an OPEN group:
        - Submit with status 'member'.
            - **Confirm the request is refused as an invalid status.**
        - Submit with status 'pending-requested'.
            - **Confirm the request is refused as an invalid status.**
        - Submit with role 'moderator'.
            - **Confirm the request is refused as an invalid role.**
    - As User7, self-requesting a PRIVATE group:
        - Submit with status 'member'.
            - **Confirm the request is refused as an invalid status.**
        - Submit with status 'pending-invited'.
            - **Confirm the request is refused as an invalid status.**
    - As User2, inviting to a PRIVATE group:
        - Submit with status 'pending-requested'.
            - **Confirm the request is refused as an invalid status.**
    - As User2, inviting to a HIDDEN group:
        - Submit with status 'member'.
            - **Confirm the request is refused as an invalid status.**

#### Status and role rules for subgroups

- [ ] As a parent admin, my self-add into a subgroup must carry the right status and role. (covered: integration)
    - As User4, a parent group admin:
        - Self-add with role 'member'.
            - **Confirm the request is refused as an invalid role.**
        - Self-add with status 'pending-invited'.
            - **Confirm the request is refused as an invalid status.**
        - Attempt to add someone else.
            - **Confirm the request is refused as an invalid userId.**

- [ ] As a subgroup joiner, my status must match the subgroup type. (covered: integration)
    - As User6, a parent group member joining a PRIVATE-OPEN subgroup:
        - Submit with status 'pending-requested'.
            - **Confirm the request is refused as an invalid status.**
    - As User7, a non-parent requesting a PRIVATE-OPEN subgroup:
        - Submit with status 'member'.
            - **Confirm the request is refused as an invalid status.**
    - As User6, a parent group member joining a HIDDEN-OPEN subgroup:
        - Submit with status 'pending-invited'.
            - **Confirm the request is refused as an invalid status.**

### [Permissions](documentation/testing/test-cases/GroupMember/create/permissions.md)
