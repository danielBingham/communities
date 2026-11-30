## [Delete PostSubscription](documentation/testing/test-cases/PostSubscription/delete/manual-regression.md)

Cases covering unsubscribing from posts.

### [Smoke Test](documentation/testing/test-cases/PostSubscription/delete/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created and is friends with User1.
- [ ] User3 has been created and is friends with User2, but not User1.

#### Cases

- [ ] As a user, I stop being notified when I unsubscribe from a post I commented on.
    - As User1:
        - Create a post.
    - As User2:
        - Comment on User1's post.
        - Unsubscribe from User1's post.
    - As User1:
        - Comment on your own post.
    - As User2:
        - **Confirm not notified.**

- [ ] As a user, I stop being notified when I unsubscribe from a post I subscribed to.
    - As User1:
        - Create a public post.
    - As User3:
        - Subscribe to User1's post.
    - As User2:
        - Comment on User1's post.
    - As User3:
        - **Confirm notification received.**
        - Unsubscribe from User1's post.
    - As User2:
        - Comment on User1's post.
    - As User3:
        - **Confirm no notification.**
