## [Read PostSubscription](documentation/testing/test-cases/PostSubscription/read/manual-regression.md)

Cases covering whether you're subscribed to a post: the "Subscribe" and
"Unsubscribe" options in the post's menu. Checking a subscription to a post
you can no longer view removes the subscription.

Subscribing and unsubscribing are covered in
[Create PostSubscription](documentation/testing/test-cases/PostSubscription/create/) and
[Delete PostSubscription](documentation/testing/test-cases/PostSubscription/delete/).

### [Smoke Test](documentation/testing/test-cases/PostSubscription/read/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] User1 has been created and has made a PUBLIC feed post.
- [ ] User2 and User3 have been created.

#### Cases

- [ ] As a user, my subscription to a post is my own.
    - As User2:
        - Subscribe to User1's post.
    - As User3:
        - Open the menu on User1's post.
            - **Confirm it offers "Subscribe".**
