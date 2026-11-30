## [Read GroupSubscription](documentation/testing/test-cases/GroupSubscription/read/full-regression.md)

Cases covering a member's notification setting for a group: "Posts",
"Mentions and Replies" or "Unsubscribe".

### [Manual Regression](documentation/testing/test-cases/GroupSubscription/read/manual-regression.md)

### Full Regression

#### Pre-requisites

- [ ] A Private Group, Private Group, has been created.
- [ ] User1 has been created and is a member of Private Group.
- [ ] User2 has been created and is **not** a member of Private Group.
- [ ] User3 has been created, was a member of Private Group, and has been banned from it.

#### Cases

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
