## [Delete PostComment](documentation/testing/test-cases/PostComment/delete/smoke-test.md)

Cases covering deleting comments on posts.

### Smoke Test

#### Pre-requisites

- [ ] User1 has been created and has created a public post.
- [ ] User2 has been created.

#### Cases

- [ ] As a user, I can delete my comments. (covered: e2e, integration)
    - As User2:
        - Comment on User1's post.
        - Delete the comment.
            - **Confirm the comment is removed.**

- [ ] A user **cannot** delete another user's comment. (covered: e2e, integration)
    - As User2:
        - Comment on User1's post.
    - As User1:
        - Check the dots menu for User2's comment.
            - **Confirm "delete" is not shown.**
