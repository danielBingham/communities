## [Create CommentReaction](documentation/testing/test-cases/CommentReaction/create/smoke-test.md)

Cases covering liking PostComments.

### Smoke Test

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created and has created at least one public post.
- [ ] User2's post has at least one comment that User1 hasn't liked.

#### Cases

- [ ] As a user, I can like a comment.
    - As User1:
        - Click the thumbs up to the left of "Reply" on the comment on User2's post.
            - **Confirm the thumbs up is filled in and highlighted.**
            - **Confirm a like count of 1, with a filled in blue thumbs up, is shown on the left side of the comment, in line with the thumbs up and "Reply" on the right.**
        - Click on the like count.
            - **Confirm a modal opens with User1 listed as liking the comment.**
