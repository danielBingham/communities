## [Query GroupMember](documentation/testing/test-cases/GroupMember/query/full-regression.md)

Cases covering searching or browsing for GroupMembers.

### [Manual Regression](documentation/testing/test-cases/GroupMember/query/manual-regression.md)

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

- [ ] At least one group has more members than fit on a single page.

#### Cases

- [ ] As a user, the member list matches what I can read individually. (covered: integration)
    - As User1:
        - Visit a group's Members list and open each member in turn.
            - **Confirm every member shown in the list can also be read individually.**
            - **Confirm no member that cannot be read individually appears in the list.**

- [ ] As a user, the full membership of a group I can see is paginated. (covered: integration)
    - As User3:
        - Visit a group with more members than fit on one page.
            - **Confirm the whole membership is reachable by paging.**

### [Permissions](documentation/testing/test-cases/GroupMember/query/permissions.md)
