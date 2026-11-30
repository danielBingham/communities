## [Update GroupSubscription](documentation/testing/test-cases/GroupSubscription/update/full-regression.md)

Cases covering a member's notification setting for a group: "Posts",
"Mentions and Replies" or "Unsubscribe".

### [Manual Regression](documentation/testing/test-cases/GroupSubscription/update/manual-regression.md)

### Full Regression

#### Pre-requisites

- [ ] A Private Group, Private Group, has been created.
- [ ] User1 has been created and is a member of Private Group.
- [ ] User2 has been created and is **not** a member of Private Group.
- [ ] User3 has been created, is a confirmed member of Private Group, and has no subscription record for it.

#### Cases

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
    - As User3:
        - Set Private Group's subscription to "posts".
            - **Confirm the change succeeds, and User3 now has a "posts" subscription to Private Group.**

### [Permissions](documentation/testing/test-cases/GroupSubscription/update/permissions.md)
