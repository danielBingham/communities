## [Read GroupPost](documentation/testing/test-cases/GroupPost/read/full-regression.md)

Cases covering GroupPost reading.  Who can view the posts in a group?

### [Manual Regression](documentation/testing/test-cases/GroupPost/read/manual-regression.md)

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

- [ ] Every group and subgroup contains posts.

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

#### Basics

- [ ] As an unauthenticated visitor, I cannot read a group post. (covered: integration)
    - As unauthenticated user:
        - Attempt to open a post permalink from Public Group.
            - **Confirm the request is refused.**

- [ ] As the author, I can always view my own group post. (covered: integration)
    - As User3:
        - Create a post in Private Group and open it.
            - **Confirm the post is returned.**

- [ ] As a user, the group post list matches what I can read individually. (covered: integration)
    - As User3:
        - Page through a group's posts.
            - **Confirm every post shown can also be opened by permalink.**
            - **Confirm no post that cannot be opened by permalink appears in the list.**

### [Permissions](documentation/testing/test-cases/GroupPost/read/permissions.md)
