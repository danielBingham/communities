## [Read CommentReaction](documentation/testing/test-cases/CommentReaction/read/smoke-test.md)

Cases covering who can see likes on PostComments.

### Smoke Test

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created and has created at least one public post with a comment.
- [ ] User3 has been created.
- [ ] User1 and User3 have both liked the comment on User2's post.

#### Cases

- [ ] As a user, I can't see likes from users I've blocked.
    - As User2:
        - Block User3.
        - View the comment on User2's post.
            - **Confirm the like count is 1.**
        - Click on the like count.
            - **Confirm only User1 is listed as liking the comment.**
        - Unblock User3.
