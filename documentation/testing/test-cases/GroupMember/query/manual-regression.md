## [Query GroupMember](documentation/testing/test-cases/GroupMember/query/manual-regression.md)

Cases covering searching or browsing for GroupMembers.

### [Smoke Test](documentation/testing/test-cases/GroupMember/query/smoke-test.md)

### Manual Regression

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

- [ ] User2 has been created and added as a moderator of each group and subgroup.
- [ ] User3 has been created and added as a member of each group.
- [ ] User4 has been created and added as an admin only of the top level groups.
- [ ] Every group and subgroup has outstanding Email Invitations.

#### Cases

- [ ] As a user, I can filter a member list using the Search control.
    - As User3:
        - Visit Public Group -> Members and enter part of a member's name.
            - **Confirm the list filters down to matching members.**
        - Clear the Search control.
            - **Confirm the full list returns.**
