## [Create PostReaction](documentation/testing/test-cases/PostReaction/create/manual-regression.md)

Cases covering reacting to Posts.

### [Smoke Test](documentation/testing/test-cases/PostReaction/create/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created and has created at least two posts.

#### Cases

- [ ] As a user, I can dislike a post.
    - As User1:
        - Dislike a second one of User2's Posts.
            - **Confirm dislike highlighted and "dislikes" is incremented by 1.**
        - Click on the reactions.
            - **Confirm User1 is shown as disliking.**
        - Sort the feed by "Most Activity".
            - **Confirm post increases rank.**

- [ ] As a user, I can react to my own post.
    - As User2:
        - Like one of your own posts.
            - **Confirm like highlighted and "likes" is incremented by 1.**
        - Click on the reactions.
            - **Confirm User2 is shown as liking.**
