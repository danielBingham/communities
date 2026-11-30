## [Create PostSubscription](documentation/testing/test-cases/PostSubscription/create/smoke-test.md)

Cases covering subscribing to posts.

### Smoke Test

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created and is friends with User1.

#### Cases

- [ ] As a user, I am subscribed to the posts I create and notified of comments.
    - As User1:
        - Create a post.
            - **Confirm subscribed.**
    - As User2:
        - Comment on User1's post.
    - As User1:
        - **Confirm notified.**

- [ ] As a user, I am subscribed to the posts I comment on and notified of comments.
    - As User1:
        - Create a post.
    - As User2:
        - Comment on User1's post.
            - **Confirm subscribed.**
    - As User1:
        - Comment on your own post.
    - As User2:
        - **Confirm notified.**
