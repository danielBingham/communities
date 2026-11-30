## [Query SiteModeration](documentation/testing/test-cases/SiteModeration/query/full-regression.md)

Cases covering the admin moderation queue: everything flagged to the site
moderators that still needs a decision.

Deciding on a flag is covered in
[Update SiteModeration](documentation/testing/test-cases/SiteModeration/update/).

### [Manual Regression](documentation/testing/test-cases/SiteModeration/query/manual-regression.md)

### Full Regression

#### Pre-requisites

- [ ] User1 has been created, and one of User1's posts has been flagged.
- [ ] A site moderator has been created.

#### Cases

- [ ] As an unauthenticated visitor, I cannot list the moderation queue.
    - As an unauthenticated visitor:
        - Request the site moderations.
            - **Confirm the request is refused as unauthenticated.**

- [ ] As a user, the moderation queue is not found.
    - As User1:
        - Request the site moderations.
            - **Confirm a not found result.**

- [ ] As a site moderator, I can filter the queue by status, post or comment.
    - As the site moderator:
        - Request the site moderations with status "flagged".
            - **Confirm only flags still awaiting a decision are returned.**
        - Request the site moderations for User1's flagged post.
            - **Confirm only that post's moderation is returned.**

### [Permissions](documentation/testing/test-cases/SiteModeration/query/permissions.md)
