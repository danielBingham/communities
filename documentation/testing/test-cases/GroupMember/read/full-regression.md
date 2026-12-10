## [Read GroupMember](documentation/testing/test-cases/GroupMember/read/full-regression.md)

Cases covering GroupMember reading.  Who can view the members of a group?

### [Smoke Test](documentation/testing/test-cases/GroupMember/read/smoke-test.md)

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

#### Cases

- [ ] As a user, the member list shows each member's role. (covered: e2e)
    - As User3:
        - Visit Public Group and open the Members tab.
            - **Confirm admins are labelled as Admin.**
            - **Confirm moderators are labelled as Moderator.**
            - **Confirm plain members carry no role label.**

- [ ] As a user, clicking a member in the list takes me to their profile. (covered: e2e)
    - As User3:
        - Visit Public Group, open the Members tab and click User1.
            - **Confirm User1's profile page loads.**

#### Basics

- [ ] As an unauthenticated visitor, I cannot read a group member. (covered: integration)
    - As unauthenticated user:
        - Attempt to read a member of Public Group.
            - **Confirm the request is refused.**

- [ ] As a user, a member who doesn't exist is not found. (covered: integration)
    - As User3:
        - Attempt to read a member of a group that doesn't exist.
            - **Confirm a not found result.**
        - Attempt to read a user who is not a member of Public Group.
            - **Confirm a not found result.**

### [Permissions](documentation/testing/test-cases/GroupMember/read/permissions.md)
