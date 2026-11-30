## [Delete PostSubscription](documentation/testing/test-cases/PostSubscription/delete/smoke-test.md)

Cases covering unsubscribing from posts.

### Smoke Test

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created and is friends with User1.

#### Cases

- [ ] As a user, I stop being notified when I unsubscribe from a post I created.
    - As User1:
        - Create a post.
        - Unsubscribe from the post.
    - As User2:
        - Comment on User1's post.
    - As User1:
        - **Confirm not notified.**
