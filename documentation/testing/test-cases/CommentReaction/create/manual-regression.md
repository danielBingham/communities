## [Create CommentReaction](documentation/testing/test-cases/CommentReaction/create/manual-regression.md)

Cases covering liking PostComments.

### [Smoke Test](documentation/testing/test-cases/CommentReaction/create/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created and has created at least one public post.
- [ ] User3 has been created.
- [ ] User2's post has at least one comment that neither User1 nor User3 has liked.
- [ ] User1 has created a comment on one of User2's posts.

#### Cases

- [ ] As a user, I can see other users' likes on a comment.
    - As User1:
        - Like the comment on User2's post.
    - As User3:
        - Like the same comment.
            - **Confirm the like count is 2.**
        - Click on the like count.
            - **Confirm both User1 and User3 are listed as liking the comment.**

- [ ] As a user, I can't like my own comment, but I can see other users' likes on it.
    - As User1:
        - View User1's own comment on User2's post.
            - **Confirm neither the thumbs up nor "Reply" is shown on it.**
    - As User3:
        - Like User1's comment.
    - As User1:
        - View User1's own comment again.
            - **Confirm a like count of 1 is shown on the left side of the comment, and there is still no thumbs up or "Reply".**

- [ ] As a user, double clicking the thumbs up doesn't like a comment twice.
    - As User1:
        - Quickly double click the thumbs up on a comment User1 hasn't liked.
        - Refresh the page.
            - **Confirm the like count only includes User1 once.**
