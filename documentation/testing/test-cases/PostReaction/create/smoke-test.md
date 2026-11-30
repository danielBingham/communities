## [Create PostReaction](documentation/testing/test-cases/PostReaction/create/smoke-test.md)

Cases covering reacting to Posts.

### Smoke Test

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created and has created at least one post.

#### Cases

- [ ] As a user, I can like a post.
    - As User1:
        - Like one of User2's Posts.
            - **Confirm like highlighted and "likes" is incremented by 1.**
        - Click on the reactions.
            - **Confirm User1 is shown as liking.**
        - Sort the feed by "Most Activity".
            - **Confirm post increases rank.**
