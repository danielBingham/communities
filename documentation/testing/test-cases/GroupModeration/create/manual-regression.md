## [Create GroupModeration](documentation/testing/test-cases/GroupModeration/create/manual-regression.md)

Cases covering GroupModeration creation.  Who can flag the posts in a group for group moderators?

### [Smoke Test](documentation/testing/test-cases/GroupModeration/create/smoke-test.md)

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

- [ ] Every group and subgroup contains posts that can be flagged.

- [ ] User1 has been created and added as an admin of each group and subgroup.
- [ ] User2 has been created and added as a moderator of each group and subgroup.
- [ ] User3 has been created and added as a member of each group and subgroup.
- [ ] User4 has been created and added as an admin only of the top level groups.
- [ ] User6 has been created and added as a member only of the top level groups.
- [ ] User7 has been created and is a non-member of all groups.

#### Cases

- [ ] As a user, flagging a post asks me for a reason.
    - As User7:
        - Flag a post in Public Group.
            - **Confirm a reason is requested before the flag is submitted.**
        - Cancel the prompt.
            - **Confirm no flag is recorded.**

- [ ] As a user, I cannot flag the same post twice.
    - As User7:
        - Flag a post in Public Group, then attempt to flag it again.
            - **Confirm the second flag is refused or the control is disabled.**
