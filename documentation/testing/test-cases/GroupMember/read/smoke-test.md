## [Read GroupMember](documentation/testing/test-cases/GroupMember/read/smoke-test.md)

Cases covering GroupMember reading.  Who can view the members of a group?

### Smoke Test

#### Pre-requisites

- [ ] A Public Group, Public Group, has been created.
- [ ] A Private Group, Private Group, has been created.
- [ ] A Hidden Group, Hidden Group, has been created.

- [ ] User1 has been created and added as an admin of each group.
- [ ] User2 has been created and added as a moderator of each group.
- [ ] User3 has been created and added as a member of each group.
- [ ] User7 has been created and is a non-member of all groups.
- [ ] User9 has been created and has been banned from Public Group.

#### Cases

- [ ] As a non-member, I can see the members of a Public Group but not of a Private or Hidden Group. (covered: e2e)
    - As User7:
        - Visit Public Group and open the Members tab.
            - **Confirm the member list is visible.**
        - Visit Private Group and open the Members tab.
            - **Confirm the member list is *not* visible.**
        - Visit Hidden Group.
            - **Confirm the group is not visible at all.**

- [ ] As a member, I can see the members of every group I belong to. (covered: e2e)
    - As User3:
        - Visit Public Group, Private Group and Hidden Group in turn and open the Members tab.
            - **Confirm the member list is visible in each.**
            - **Confirm User1 is listed as Admin and User2 as Moderator.**

- [ ] A banned member **cannot** view the members of the group they were banned from. (covered: integration)
