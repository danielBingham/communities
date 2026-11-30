## [Delete PostReaction](documentation/testing/test-cases/PostReaction/delete/smoke-test.md)

Cases covering removing reactions from Posts.

### Smoke Test

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created and has created at least one post.
- [ ] User1 has liked one of User2's posts.

#### Cases

- [ ] As a user, I can unlike a post.
    - As User1:
        - Unlike one of User2's Posts.
            - **Confirm like unhighlighted and "likes" is decremented by 1.**
        - Click on the reactions.
            - **Confirm User1 is not shown as liking.**
        - Sort the feed by "Most Activity".
            - **Confirm post decreases rank.**
