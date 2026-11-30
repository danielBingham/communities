## [Delete GroupMember](documentation/testing/test-cases/GroupMember/delete/manual-regression.md)

Cases covering GroupMember deletion: leaving a group, declining or cancelling
a pending membership, and removing another member.

### [Smoke Test](documentation/testing/test-cases/GroupMember/delete/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] A Public Group, Public Group, and a Hidden Group, Hidden Group, have
      been created.
- [ ] User3 has been created and added as a member of both groups.

#### Cases

- [ ] As a member, leaving a group is confirmed before it takes effect.
    - As User3:
        - Click "Leave Group" on Public Group.
            - **Confirm a confirmation prompt is shown.**
        - Cancel the prompt.
            - **Confirm you are still a member.**

- [ ] As a user who left a Hidden Group, the group becomes invisible to me.
    - As User3:
        - Leave Hidden Group.
            - **Confirm the group no longer appears in your Groups list.**
        - Attempt to visit the group by URL.
            - **Confirm a not found page renders.**
