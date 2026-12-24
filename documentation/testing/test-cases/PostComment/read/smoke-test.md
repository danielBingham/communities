## [Read PostComment](documentation/testing/test-cases/PostComment/read/smoke-test.md)

Cases covering who can and cannot see post comments.

### Smoke Test

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created and is friends with User1.
- [ ] User3 has been created and is friends with User2, but not User1.

#### Cases

- [ ] As a user, comments on public posts are always viewable. (covered: e2e, integration)
    - As User1:
        - Create a public post.
    - As User2:
        - Comment on User1's post.
    - As User3:
        - Attempt to view User2's comment by direct link.
            - **Confirm visible.**

- [ ] As a user, comments on private posts are only visible to the post author's friends. (covered: e2e, integration)
    - As User1:
        - Create a private post.
    - As User2:
        - Comment on User1's post.
    - As User3:
        - Attempt to view User2's comment by direct link.
            - **Confirm not visible.**
