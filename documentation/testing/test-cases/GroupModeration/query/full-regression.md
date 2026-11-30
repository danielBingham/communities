## [Query GroupModeration](documentation/testing/test-cases/GroupModeration/query/full-regression.md)

Cases covering a group's moderation queue: the posts and comments that have
been flagged to the group's moderators, and the posts waiting for approval.

The moderation status of a single post is covered in
[Read GroupModeration](documentation/testing/test-cases/GroupModeration/read/).

### [Manual Regression](documentation/testing/test-cases/GroupModeration/query/manual-regression.md)

### Full Regression

#### Pre-requisites

- [ ] A Private Group, Private Group, has been created, and has posts flagged
      to its moderators.
- [ ] User1 has been created and is an admin of Private Group.
- [ ] User2 has been created and is a member of Private Group.
- [ ] User3 has been created and is **not** a member of Private Group.

#### Cases

- [ ] As an unauthenticated visitor, I cannot list a group's moderation queue.
    - As an unauthenticated visitor:
        - Request Private Group's moderations.
            - **Confirm the request is refused as unauthenticated.**

- [ ] As a member who isn't a moderator, I cannot list my group's moderation queue.
    - As User2:
        - Request Private Group's moderations.
            - **Confirm the request is refused as not authorized.**

- [ ] As a user who can't see a group's posts, its moderation queue is not found.
    - As User3:
        - Request Private Group's moderations.
            - **Confirm a not found result.**

- [ ] As a group moderator, I can filter the queue by status.
    - As User1:
        - Request Private Group's moderations with status "approved".
            - **Confirm only approved moderations are returned.**

### [Permissions](documentation/testing/test-cases/GroupModeration/query/permissions.md)
