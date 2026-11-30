## [Update PostReaction](documentation/testing/test-cases/PostReaction/update/smoke-test.md)

Cases covering updating reactions to Posts.

### Smoke Test

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created and has created at least one post.
- [ ] User1 has liked one of User2's posts.

#### Cases

- [ ] As a user, I can change a like to a dislike.
    - As User1:
        - Dislike the User2 Post previously liked.
            - **Confirm dislike highlighted and like not highlighted.**
            - **Confirm "dislikes" is incremented by 1 and "likes" is decremented by 1.**
        - Click on the reactions.
            - **Confirm User1 is shown as disliking.**
        - Sort the feed by "Most Activity".
            - **Confirm post rank stays the same.**
