## [Create PostComment](documentation/testing/test-cases/PostComment/create/full-regression.md)

Cases covering making comments on posts.

### [Manual Regression](documentation/testing/test-cases/PostComment/create/manual-regression.md)

### Full Regression

#### Pre-requisites

- [ ] User1 has been created and has made a PUBLIC feed post.
- [ ] User2 has been created.

The post comment endpoints are not yet covered by the Integration suite, so
these cases are run by hand.

#### Validation

- [ ] As a user, a comment needs content.
    - As User2:
        - Request to comment on User1's post without any content.
            - **Confirm the request is refused because content is required.**

- [ ] As a user, a comment is limited to 5000 characters.
    - As User2:
        - In the comment form on User1's post, paste more than 5000 characters.
            - **Confirm the form says comments are limited to 5000 characters, and the extra text isn't added.**
        - Request to comment with more than 5000 characters.
            - **Confirm the request is refused as invalid.**

- [ ] As a user, I can't set a comment's moderation or dates.
    - As User2:
        - Request to comment on User1's post with a `siteModerationId`, a
          `groupModerationId`, a `createdDate` or an `updatedDate`, one at a
          time.
            - **Confirm each request is refused, saying the field may not be set.**

### [Permissions](documentation/testing/test-cases/PostComment/create/permissions.md)
