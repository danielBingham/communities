## [Create PostSubscription](documentation/testing/test-cases/PostSubscription/create/manual-regression.md)

Cases covering subscribing to posts.

### [Smoke Test](documentation/testing/test-cases/PostSubscription/create/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created and is friends with User1.
- [ ] User3 has been created and is friends with User2, but not User1.

#### Cases

- [ ] As a user, I am notified of comments on a post I subscribed to.
    - As User1:
        - Create a public post.
    - As User3:
        - Subscribe to User1's post.
    - As User2:
        - Comment on User1's post.
    - As User3:
        - **Confirm notification received.**

- [ ] As a user, I stop being notified when I lose the ability to view a subscribed post.
    - As User1:
        - Create a public post.
    - As User3:
        - Subscribe to User1's post.
    - As User1:
        - Change visibility of post to private.
    - As User2:
        - Comment on User1's post.
    - As User3:
        - **Confirm no notification.**
