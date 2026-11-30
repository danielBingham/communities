## [Update PostComment](documentation/testing/test-cases/PostComment/update/full-regression.md)

Cases covering editing comments on posts.

### [Manual Regression](documentation/testing/test-cases/PostComment/update/manual-regression.md)

### Full Regression

#### Pre-requisites

- [ ] User1 has been created and has made a PUBLIC feed post.
- [ ] User2 has been created and has commented on User1's post.

The post comment endpoints are not yet covered by the Integration suite, so
these cases are run by hand.

#### Validation

- [ ] As a user, an edited comment still needs content, within 5000 characters.
    - As User2:
        - Request to edit your comment with its content set to null.
            - **Confirm the request is refused because content is required.**
        - Request to edit your comment with more than 5000 characters.
            - **Confirm the request is refused as invalid, and the comment is unchanged.**

- [ ] As a user, I can't move a comment, or change its author, moderation or dates.
    - As User2:
        - Request to edit your comment with a different `postId`, then a
          different `userId`.
            - **Confirm each request is refused, and the comment is unchanged.**
        - Request to edit your comment with a `siteModerationId`, a
          `groupModerationId`, a `createdDate` or an `updatedDate`, one at a
          time.
            - **Confirm each request is refused, saying the field may not be set.**

### [Permissions](documentation/testing/test-cases/PostComment/update/permissions.md)
