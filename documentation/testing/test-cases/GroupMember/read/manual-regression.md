## [Read GroupMember](documentation/testing/test-cases/GroupMember/read/manual-regression.md)

Cases covering GroupMember reading.  Who can view the members of a group?

### [Smoke Test](documentation/testing/test-cases/GroupMember/read/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] A Public Group, Public Group, has been created with User1 as an admin
      and User2 as a moderator.
- [ ] User3 has been created and added as a member of Public Group.

#### Cases

- [ ] As a user, the member list shows each member's role.
    - As User3:
        - Visit Public Group and open the Members tab.
            - **Confirm admins are labelled as Admin.**
            - **Confirm moderators are labelled as Moderator.**
            - **Confirm plain members carry no role label.**

- [ ] As a user, clicking a member in the list takes me to their profile.
    - As User3:
        - Visit Public Group, open the Members tab and click User1.
            - **Confirm User1's profile page loads.**
