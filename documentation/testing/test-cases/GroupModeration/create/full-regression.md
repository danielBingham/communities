## [Create GroupModeration](documentation/testing/test-cases/GroupModeration/create/full-regression.md)

Cases covering GroupModeration creation.  Who can flag the posts in a group for group moderators?

### [Smoke Test](documentation/testing/test-cases/GroupModeration/create/smoke-test.md)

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

- [ ] Every group and subgroup contains posts that can be flagged.

- [ ] User1 has been created and added as an admin of each group and subgroup.
- [ ] User2 has been created and added as a moderator of each group and subgroup.
- [ ] User3 has been created and added as a member of each group and subgroup.
- [ ] User4 has been created and added as an admin only of the top level groups.
- [ ] User6 has been created and added as a member only of the top level groups.
- [ ] User7 has been created and is a non-member of all groups.
- [ ] A post in Public Group has a comment from User6.

#### Cases

- [ ] As a user, flagging a post asks me to confirm. (covered: e2e)
    - As User7:
        - Choose "Flag for Group Moderators" from the menu on a post in Public Group.
            - **Confirm you're asked whether the post breaks the group's rules before the flag is submitted.**
        - Cancel.
            - **Confirm no flag is recorded: the post isn't marked "flagged", still offers the flag, and isn't in the group's moderation queue.**

- [ ] As a user, I cannot flag the same post twice. (covered: e2e, integration)
    - As User7:
        - Flag a post in Public Group, then open its menu again.
            - **Confirm the menu says "Flagged", and offers no flag.**

#### Comments

- [ ] As a member, I can flag a comment for the group's moderators. (covered: e2e)
    - As User3:
        - Open the menu on User6's comment in Public Group and click "Flag for Group Moderators".
            - **Confirm the app asks you to confirm.**
        - Confirm it.
            - **Confirm the comment is marked "flagged", and its menu now shows "Flagged", and can't be flagged again.**

#### Notifications

- [ ] As a group moderator, I'm notified when a post or a comment in my group is flagged. (covered: e2e)
    - As User3:
        - Flag a post in Public Group for the group's moderators.
    - As User1 and User2:
        - **Confirm a notification is received that a post in Public Group is awaiting moderation.**
        - Open the notification.
            - **Confirm it opens the flagged post.**
    - As User3:
        - Flag a comment in Public Group for the group's moderators.
    - As User1 and User2:
        - **Confirm a notification is received that a comment in Public Group has been flagged.**
    - As User6:
        - **Confirm no notification is received, since you aren't a moderator.**

### [Permissions](documentation/testing/test-cases/GroupModeration/create/permissions.md)
