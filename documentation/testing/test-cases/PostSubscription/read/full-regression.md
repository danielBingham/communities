## [Read PostSubscription](documentation/testing/test-cases/PostSubscription/read/full-regression.md)

Cases covering whether you're subscribed to a post: the "Subscribe" and
"Unsubscribe" options in the post's menu. Checking a subscription to a post
you can no longer view removes the subscription.

Subscribing and unsubscribing are covered in
[Create PostSubscription](documentation/testing/test-cases/PostSubscription/create/) and
[Delete PostSubscription](documentation/testing/test-cases/PostSubscription/delete/).

### [Manual Regression](documentation/testing/test-cases/PostSubscription/read/manual-regression.md)

### Full Regression

#### Pre-requisites

- [ ] User1 has been created and has made a PUBLIC and a PRIVATE feed post.
- [ ] User2 has been created, is friends with User1, and has subscribed to
      both of User1's posts.
- [ ] User3 has been created and is **not** friends with User1.

#### Cases

- [ ] As an unauthenticated visitor, I cannot read a post subscription.
    - As an unauthenticated visitor:
        - Request a subscription to User1's PUBLIC post.
            - **Confirm the request is refused as unauthenticated.**

- [ ] As a user, a subscription I don't have is not found.
    - As User3:
        - Request your subscription to User1's PUBLIC post.
            - **Confirm a not found result.**

- [ ] As a user who can no longer view a post, my subscription is not found and is removed.
    - As User1:
        - Unfriend User2.
    - As User2:
        - Request your subscription to User1's PRIVATE post.
            - **Confirm a not found result.**
    - As User1:
        - Send User2 a friend request.
    - As User2:
        - Accept the friend request.
        - Open the menu on User1's PRIVATE post.
            - **Confirm it offers "Subscribe".**

### [Permissions](documentation/testing/test-cases/PostSubscription/read/permissions.md)
