## [Delete CommentReaction](documentation/testing/test-cases/CommentReaction/delete/smoke-test.md)

Cases covering removing likes from PostComments.

### Smoke Test

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created and has created at least one public post.
- [ ] User1 has liked a comment on User2's post.

#### Cases

- [ ] As a user, I can unlike a comment.
    - As User1:
        - Click the highlighted thumbs up on the comment User1 liked.
            - **Confirm the thumbs up is no longer filled in or highlighted.**
            - **Confirm the like count is decremented by 1, and is hidden if it reaches 0.**
