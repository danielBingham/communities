## [Update GroupModeration](documentation/testing/test-cases/GroupModeration/update/full-regression.md)

Cases covering GroupModeration updating.  Who can moderate the posts in a group?

### [Smoke Test](documentation/testing/test-cases/GroupModeration/update/smoke-test.md)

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

- [ ] Every group and subgroup contains posts that have been flagged.

- [ ] User1 has been created and added as an admin of each group and subgroup.
- [ ] User2 has been created and added as a moderator of each group and subgroup.
- [ ] User3 has been created and added as a member of each group and subgroup.
- [ ] User4 has been created and added as an admin only of the top level groups.
- [ ] User6 has been created and added as a member only of the top level groups.
- [ ] User7 has been created and is a non-member of all groups.
- [ ] Two comments by User6 on a post in Public Group have been flagged for
      the group's moderators.
- [ ] A post User3 made in Public Group has been flagged.

#### Cases

- [ ] As a group moderator, moderating a post lets me give a reason. (covered: e2e)
    - As User2:
        - Reject a flagged post in Public Group.
            - **Confirm a reason can be supplied.**
    - As User3, the post's author:
        - **Confirm a notification of the moderation decision is received.**
        - Open the post.
            - **Confirm the reason is shown.**

- [ ] As a group moderator, I can reverse a moderation decision. (partially covered: integration)
    - NOTE: The integration tests cover the API, which takes the change. The
      app doesn't offer it yet, so it can't be run by hand: once a post is
      approved or rejected, its moderators are no longer offered the
      "Moderate for Group" dialog.
    - As User2:
        - Reject a flagged post in Public Group, then approve it.
            - **Confirm the post returns to the group.**

#### Comments

- [ ] As a group moderator, I can approve a flagged comment, and it stays. (covered: e2e)
    - As User2:
        - Open Public Group -> Moderation and approve the first of User6's flagged comments.
            - **Confirm it's no longer waiting for a decision.**
    - As User3:
        - Open the post.
            - **Confirm User6's comment is still shown.**

- [ ] As a group moderator, rejecting a flagged comment hides it and tells its author. (covered: e2e)
    - As User2:
        - Reject the second of User6's flagged comments, with a reason.
    - As User3:
        - Open the post.
            - **Confirm the comment shows "Comment removed by a Group moderator", with the reason, and not its text.**
    - As User6:
        - **Confirm a notification is received that the group's moderators removed your comment.**

#### Notifications

- [ ] As the author, I'm notified when a group moderator rejects my flagged post. (covered: e2e)
    - As User2:
        - Reject User3's flagged post, with a reason.
    - As User3:
        - **Confirm a notification is received that the moderators of Public Group removed your post.**
        - Open the notification.
            - **Confirm the post shows "Post removed by a Group moderator", with the reason.**

### [Permissions](documentation/testing/test-cases/GroupModeration/update/permissions.md)
