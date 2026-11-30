## [Read PostSubscription](documentation/testing/test-cases/PostSubscription/read/smoke-test.md)

Cases covering whether you're subscribed to a post: the "Subscribe" and
"Unsubscribe" options in the post's menu. Checking a subscription to a post
you can no longer view removes the subscription.

Subscribing and unsubscribing are covered in
[Create PostSubscription](documentation/testing/test-cases/PostSubscription/create/) and
[Delete PostSubscription](documentation/testing/test-cases/PostSubscription/delete/).

### Smoke Test

#### Pre-requisites

- [ ] User1 has been created and has made a PUBLIC feed post.
- [ ] User2 has been created.

#### Cases

- [ ] As a user, the post menu shows whether I'm subscribed.
    - As User2:
        - Open the menu on User1's post.
            - **Confirm it offers "Subscribe".**
        - Click "Subscribe", reload the page and open the menu again.
            - **Confirm it offers "Unsubscribe".**
        - Click "Unsubscribe", reload the page and open the menu again.
            - **Confirm it offers "Subscribe".**
