## [Delete CommentReaction](documentation/testing/test-cases/CommentReaction/delete/manual-regression.md)

Cases covering removing likes from PostComments.

### [Smoke Test](documentation/testing/test-cases/CommentReaction/delete/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created and has created at least one public post.
- [ ] User3 has been created.
- [ ] User1 and User3 have both liked the same comment on User2's post.

#### Cases

- [ ] As a user, unliking a comment only removes my like.
    - As User1:
        - Unlike the comment.
            - **Confirm the like count is 1.**
        - Click on the like count.
            - **Confirm User3 is listed as liking the comment and User1 is not.**

- [ ] As a user, I can like a comment again after unliking it.
    - As User1:
        - Like the comment again.
            - **Confirm the thumbs up is filled in and highlighted, and the like count is 2.**
