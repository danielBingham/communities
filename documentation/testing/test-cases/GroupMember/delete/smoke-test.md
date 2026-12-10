## [Delete GroupMember](documentation/testing/test-cases/GroupMember/delete/smoke-test.md)

Cases covering GroupMember deletion: leaving a group, declining or cancelling
a pending membership, and removing another member.

### Smoke Test

#### Pre-requisites

- [ ] A Public Group, Public Group, has been created with User1 as its only
      admin, User2 as moderator and User3 as member.
- [ ] Public Group contains posts.

#### Cases

- [ ] As a member, I can leave a group. (covered: e2e)
    - As User3:
        - Visit Public Group and click "Leave", under "More".
            - **Confirm you are removed from the member list.**
            - **Confirm the group's posts no longer appear in your feed.**

- [ ] As a group moderator, I can remove a member. (covered: e2e)
    - As User2:
        - Open Public Group -> Members and remove a plain member.
            - **Confirm the member is removed from the list.**

- [ ] As the last group admin, I cannot leave the group. (covered: integration)
    - As User1, the only admin of a group:
        - Attempt to leave the group.
            - **Confirm the request is refused and you remain a member.**
