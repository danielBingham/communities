## [Update PostReaction](documentation/testing/test-cases/PostReaction/update/manual-regression.md)

Cases covering updating reactions to Posts.

### [Smoke Test](documentation/testing/test-cases/PostReaction/update/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created and has created at least one post.
- [ ] User1 has disliked one of User2's posts -- the state left by the Smoke
      Test above.

#### Cases

- [ ] As a user, I can change a dislike to a like.
    - As User1:
        - Like the User2 Post previously disliked.
            - **Confirm like is highlighted and dislike is not highlighted.**
            - **Confirm likes is incremented by 1 and dislikes is decremented by 1.**
        - Click on the reactions.
            - **Confirm User1 is shown as liking.**
        - Sort the feed by "Most Activity".
            - **Confirm post stays the same in rank.**
