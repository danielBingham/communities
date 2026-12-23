## [Update GroupSubscription](documentation/testing/test-cases/GroupSubscription/update/full-regression.md)

Cases covering a member's notification setting for a group: "Posts",
"Mentions and Replies" or "Unsubscribe".

### [Smoke Test](documentation/testing/test-cases/GroupSubscription/update/smoke-test.md)

### Full Regression

#### Pre-requisites

- [ ] A Public Group, Public Group, has been created.
- [ ] User1 and User2 have been created and are members of Public Group.
- [ ] A Public Group, Approval Group, has been created with its Posting
      Permissions set to 'Requires Approval'. User3 has been created and is
      its admin, User1 is a member set to "Posts", and User2 is a member.
- [ ] A Private Group, Private Group, has been created.
- [ ] User1 is a member of Private Group.
- [ ] User2 is **not** a member of Private Group.
- [ ] User3 is a confirmed member of Private Group, and has no subscription record for it.

The end-to-end tests cover the cases that can be reached through the UI. The
ones under "Requests the bell never makes" ask the API directly, and are for
the Integration suite, which doesn't cover GroupSubscription yet.

#### Default setting

- [ ] As a new member, my notification setting starts at "Mentions and Replies". (covered: e2e)
    - NOTE: This case covers a current bug: a new member's setting is saved
      as null, so the bell's accessible name says "null" (its icon is right).
      The end-to-end test runs as a to-do, which reports its result without
      failing the run, until the bug is fixed. See
      `documentation/issues/GroupSubscription/bug/new-group-subscriptions-are-saved-without-a-status.md`.
    - As User1:
        - Create a group.
            - **Confirm the new group's notification bell shows "Mentions and Replies".**
    - As User2:
        - Join Public Group again after leaving it.
            - **Confirm the bell shows "Mentions and Replies".**

#### What each setting sends

- [ ] As a member set to "Mentions and Replies", I'm told about mentions and replies but not new posts. (covered: e2e)
    - As User1:
        - Set Public Group's notification bell to "Mentions and Replies".
    - As User2:
        - Post in Public Group without mentioning User1.
    - As User1:
        - **Confirm no notification of the new post is received.**
    - As User2:
        - Post in Public Group and mention User1.
    - As User1:
        - **Confirm a notification of the mention is received.**

- [ ] As a member, I'm not notified of my own posts. (covered: e2e)
    - As User1:
        - Set Public Group's notification bell to "Posts".
        - Post in Public Group.
            - **Confirm User1 isn't notified of their own post.**

- [ ] As a member set to "Posts", I'm told about a post that needed approval only once it's approved. (covered: e2e)
    - As User2:
        - Post in Approval Group.
    - As User1:
        - **Confirm no notification is received while the post is pending.**
    - As User3:
        - Approve User2's post.
    - As User1:
        - **Confirm a notification of User2's new post is received.**

#### Unsubscribing

- [ ] As a member, unsubscribing from a group stops my notifications for posts in it I'd subscribed to. (covered: e2e)
    - As User1:
        - Post in Public Group.
    - As User2:
        - Comment on User1's post.
    - As User1:
        - **Confirm a notification of the comment is received.**
        - Choose "Unsubscribe" from Public Group's notification bell.
    - As User2:
        - Comment on User1's post again.
    - As User1:
        - **Confirm no notification of the second comment is received.**
        - Subscribe to the post from its menu.
    - As User2:
        - Comment a third time.
    - As User1:
        - **Confirm a notification of the third comment is received.**

- [ ] As a member unsubscribed from a group, commenting on a post in it doesn't subscribe me to the post. (covered: e2e)
    - As User1:
        - Choose "Unsubscribe" from Public Group's notification bell.
        - Comment on User2's post in Public Group.
    - As User2:
        - Comment on the post again.
    - As User1:
        - **Confirm no notification of User2's comment is received.**
        - Open the post's menu.
            - **Confirm it offers to subscribe, not to unsubscribe.**

#### Requests the bell never makes

- [ ] As an unauthenticated visitor, I cannot change a group notification setting.
    - As an unauthenticated visitor:
        - Attempt to change Private Group's subscription.
            - **Confirm the request is refused as unauthenticated.**

- [ ] As a non-member, I cannot change a notification setting for a group.
    - As User2:
        - Attempt to set Private Group's subscription to "posts".
            - **Confirm a not found result.**

- [ ] As a member, I can only choose one of the three settings.
    - As User1:
        - Attempt to set Private Group's subscription to a value other than "posts", "mentions" or "unsubscribed".
            - **Confirm the request is refused as invalid.**

- [ ] As a member with no notification setting on record, changing it creates one.
    - NOTE: This case covers a current bug: the request fails with a server
      error. See
      `documentation/issues/GroupSubscription/bug/some-group-subscription-changes-fail-with-a-server-error.md`.
    - As User3:
        - Set Private Group's subscription to "posts".
            - **Confirm the change succeeds, and User3 now has a "posts" subscription to Private Group.**

### [Permissions](documentation/testing/test-cases/GroupSubscription/update/permissions.md)
