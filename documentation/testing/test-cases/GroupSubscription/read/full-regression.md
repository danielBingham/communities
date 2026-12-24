## [Read GroupSubscription](documentation/testing/test-cases/GroupSubscription/read/full-regression.md)

Cases covering a member's notification setting for a group: "Posts",
"Mentions and Replies" or "Unsubscribe".

### [Smoke Test](documentation/testing/test-cases/GroupSubscription/read/smoke-test.md)

### Full Regression

#### Pre-requisites

- [ ] A Public Group, Public Group, and a Private Group, Private Group, have been created.
- [ ] User1 has been created and is a member of both groups.
- [ ] User2 has been created and is **not** a member of Private Group.
- [ ] User3 has been created, was a member of Private Group, and has been banned from it.
- [ ] User4 has been created and has a pending invitation to Public Group.

The end-to-end tests cover the cases that can be reached through the UI. The
ones under "Requests the bell never makes" ask the API directly, and are for
the Integration suite, which doesn't cover GroupSubscription yet.

#### Joining and leaving

- [ ] As a member, my notification setting goes away when I leave the group. (covered: e2e)
    - NOTE: This case covers a current bug: a new member's setting is saved
      as null, so the bell's accessible name says "null" (its icon is right).
      The end-to-end test runs as a to-do, which reports its result without
      failing the run, until the bug is fixed. See
      `documentation/issues/GroupSubscription/bug/new-group-subscriptions-are-saved-without-a-status.md`.
    - As User1:
        - Leave Public Group.
        - Open Public Group's profile.
            - **Confirm no notification bell is shown.**
        - Rejoin Public Group.
            - **Confirm the bell is back, set to "Mentions and Replies".**

- [ ] As an invited member, I have a notification setting only once I accept. (covered: e2e)
    - NOTE: This case covers a current bug: a new member's setting is saved
      as null, so the bell's accessible name says "null" (its icon is right).
      The end-to-end test runs as a to-do, which reports its result without
      failing the run, until the bug is fixed. See
      `documentation/issues/GroupSubscription/bug/new-group-subscriptions-are-saved-without-a-status.md`.
    - As User4:
        - Open Public Group's profile.
            - **Confirm no notification bell is shown.**
        - Accept the invitation.
            - **Confirm the bell is shown, set to "Mentions and Replies".**

#### Requests the bell never makes

- [ ] As an unauthenticated visitor, I cannot read a group notification setting.
    - As an unauthenticated visitor:
        - Request Private Group's subscription.
            - **Confirm the request is refused as unauthenticated.**

- [ ] As a non-member, my group notification setting is not found.
    - As User2:
        - Request Private Group's subscription.
            - **Confirm a not found result.**

- [ ] As a user who can no longer see a group, my notification setting is not found and is removed.
    - As User3:
        - Request Private Group's subscription.
            - **Confirm a not found result.**
            - **Confirm User3 no longer has a subscription to Private Group.**

### [Permissions](documentation/testing/test-cases/GroupSubscription/read/permissions.md)
