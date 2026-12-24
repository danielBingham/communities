## [Update PostComment](documentation/testing/test-cases/PostComment/update/smoke-test.md)

Cases covering editing comments on posts.

### Smoke Test

#### Pre-requisites

- [ ] User1 has been created and has created a public post.
- [ ] User2 has been created.

#### Cases

- [ ] As a user, I can edit my comments. (covered: e2e, integration)
    - As User2:
        - Comment on User1's post.
        - Edit the comment.
        - Write edit text.
        - Post the edit.
            - **Confirm comment shows the edit.**
