## [Delete PostReaction](documentation/testing/test-cases/PostReaction/delete/manual-regression.md)

Cases covering removing reactions from Posts.

### [Smoke Test](documentation/testing/test-cases/PostReaction/delete/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created and has created at least two posts.
- [ ] User1 has disliked a second one of User2's posts.

#### Cases

- [ ] As a user, I can remove a dislike from a post.
    - As User1:
        - Remove a dislike from a second one of User2's Posts.
            - **Confirm dislike is not highlighted and "dislikes" is decremented by 1.**
        - Click on the reactions.
            - **Confirm User1 is not shown as disliking.**
        - Sort the feed by "Most Activity".
            - **Confirm post decreases rank.**
