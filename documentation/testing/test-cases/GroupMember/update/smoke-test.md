## [Update GroupMember](documentation/testing/test-cases/GroupMember/update/smoke-test.md)

Cases covering GroupMember updates: accepting invitations, approving and
rejecting requests, banning and un-banning, and changing roles.

### Smoke Test

#### Pre-requisites

- [ ] A Public Group, Public Group, and a Private Group, Private Group, have
      been created.
- [ ] User1 has been created and added as an admin of each group.
- [ ] User2 has been created and added as a moderator of each group.
- [ ] User3 has been created and added as a member of each group.
- [ ] User7 has been created and is a non-member of all groups.
- [ ] User8 has been created and has a pending invitation to Public Group.
- [ ] Public Group contains posts.

#### Cases

- [ ] As a group moderator, I can accept a membership request. (covered: e2e)
    - As User7:
        - Request membership of Private Group.
    - As User2:
        - Open Private Group -> Members -> Requests and accept User7's request.
            - **Confirm User7 becomes a confirmed member.**
    - As User7:
        - Visit Private Group.
            - **Confirm the group's posts are now visible.**

- [ ] As a group moderator, I can ban a member. (covered: e2e)
    - As User2:
        - Open Public Group -> Members and ban User3.
            - **Confirm User3's status changes to banned.**
    - As User3:
        - Visit Public Group.
            - **Confirm the group is no longer visible.**

- [ ] As a group admin, I can promote a member. (covered: e2e)
    - As User1:
        - Open Public Group -> Members and promote a member to 'moderator'.
            - **Confirm the role changes to moderator.**
        - Promote the same member on to 'admin'.
            - **Confirm the role changes to admin.**

- [ ] As an invited user, I can accept my invitation. (covered: e2e)
    - As User8:
        - Open the invitation to Public Group and accept it.
            - **Confirm you become a confirmed member.**
