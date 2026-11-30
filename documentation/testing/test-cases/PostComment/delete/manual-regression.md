## [Delete PostComment](documentation/testing/test-cases/PostComment/delete/manual-regression.md)

Cases covering deleting comments on posts.

### [Smoke Test](documentation/testing/test-cases/PostComment/delete/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] User1 has been created and has created a public post.
- [ ] User2 has been created.

#### Cases

- [ ] As a user mentioned in a deleted comment, I can still view the post from the notification.
    - As User2:
        - Comment on User1's post, mentioning User1.
        - Delete the comment.
    - As User1:
        - Click on the mention notification.
            - **Confirm it shows the post, but the comment is gone.**
