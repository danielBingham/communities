## [Create GroupMember](documentation/testing/test-cases/GroupMember/create/smoke-test.md)

Cases covering GroupMember creation: joining a group, requesting membership,
and inviting others to join.

Accepting, rejecting and banning are status transitions and are covered in
[Update GroupMember](documentation/testing/test-cases/GroupMember/update/).

### Smoke Test

#### Pre-requisites

- [ ] A Public Group, Public Group, has been created.
- [ ] A Private Group, Private Group, has been created.
- [ ] A Hidden Group, Hidden Group, has been created.

- [ ] Each group contains posts.
- [ ] User2 has been created and added as a moderator of each group.
- [ ] User7 has been created and is a non-member of all groups.
- [ ] User2 has a friend who is a non-member of all groups, available to invite.

#### Cases

- [ ] As a non-member, I can join a Public Group. (covered: e2e)
    - As User7:
        - Visit Public Group and click "Join".
            - **Confirm you become a confirmed member immediately.**
            - **Confirm the group's posts become visible.**

- [ ] As a non-member, I can request membership of a Private Group. (covered: e2e)
    - As User7:
        - Visit Private Group and click "Request".
            - **Confirm the request is recorded as pending.**
            - **Confirm the group's posts remain *not* visible.**
    - As User2, a group moderator:
        - Open the group's pending requests.
            - **Confirm User7's request is listed.**

- [ ] As a group moderator, I can invite a friend to join. (covered: e2e)
    - As User2:
        - Visit Hidden Group -> Members -> Invite Friends and invite a non-member friend.
            - **Confirm the invitation is recorded as pending.**
    - As the invited user:
        - **Confirm an invitation notification is received.**
        - Accept the invitation.
            - **Confirm you become a confirmed member.**
