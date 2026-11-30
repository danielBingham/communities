## [Read SiteModeration](documentation/testing/test-cases/SiteModeration/read/full-regression.md)

Cases covering reading a single site moderation: whether something has been
flagged or removed, and the moderator's reason.

### [Smoke Test](documentation/testing/test-cases/SiteModeration/read/smoke-test.md)

### Full Regression

#### Pre-requisites

- [ ] User1 has been created and has made a PRIVATE feed post, which has been flagged.
- [ ] User2 has been created and is friends with User1.
- [ ] User3 has been created and is **not** friends with User1.

#### Cases

- [ ] As an unauthenticated visitor, I cannot read a site moderation.
    - As an unauthenticated visitor:
        - Request the moderation of User1's post.
            - **Confirm the request is refused as unauthenticated.**

- [ ] As a user, I can read the moderation of something I can see.
    - As User2:
        - Request the moderation of User1's post.
            - **Confirm it's returned.**

- [ ] As a user, the moderation of something I can't see is not found.
    - As User3:
        - Request the moderation of User1's post.
            - **Confirm a not found result.**

- [ ] As a user, a moderation that doesn't exist is not found.
    - As User2:
        - Request a moderation id that doesn't exist.
            - **Confirm a not found result.**

### [Permissions](documentation/testing/test-cases/SiteModeration/read/permissions.md)
