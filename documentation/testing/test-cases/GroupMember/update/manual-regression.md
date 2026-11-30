## [Update GroupMember](documentation/testing/test-cases/GroupMember/update/manual-regression.md)

Cases covering GroupMember updates: accepting invitations, approving and
rejecting requests, banning and un-banning, and changing roles.

### [Smoke Test](documentation/testing/test-cases/GroupMember/update/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] A Public Group, Public Group, has been created with User1 as an admin,
      User2 as a moderator and at least one plain member.

#### Cases

- [ ] As a group moderator, the members interface only offers actions I am allowed to take.
    - As User2, a group moderator:
        - Open Public Group -> Members and open the actions menu for a plain member.
            - **Confirm "Ban" and "Remove" are offered.**
            - **Confirm "Promote to Admin" is *not* offered.**
        - Open the actions menu for an admin.
            - **Confirm no destructive actions are offered.**

- [ ] As a group admin, banning a member is confirmed before it takes effect.
    - As User1:
        - Ban a member from Public Group.
            - **Confirm a confirmation prompt is shown.**
        - Cancel the prompt.
            - **Confirm the member is not banned.**
