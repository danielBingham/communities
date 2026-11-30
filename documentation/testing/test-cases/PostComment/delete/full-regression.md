## [Delete PostComment](documentation/testing/test-cases/PostComment/delete/full-regression.md)

Cases covering deleting comments on posts.

### [Manual Regression](documentation/testing/test-cases/PostComment/delete/manual-regression.md)

### Full Regression

#### Pre-requisites

- [ ] A Public Group, Public Group, has been created with a post in it.
- [ ] User1 has been created and is a moderator of Public Group.
- [ ] User2 has been created, is a member of Public Group, and has commented
      on its post.

The post comment endpoints are not yet covered by the Integration suite, so
these cases are run by hand. The app only offers "Delete" on your own
comments, so a group moderator deleting someone else's comment uses the API.

#### Group posts

- [ ] As a group moderator, I can delete a member's comment on a group post, and its author is notified.
    - NOTE: This case covers a current bug.
    - As User1:
        - Request to delete User2's comment.
            - **Confirm the comment is deleted.**
    - As User2:
        - **Confirm a notification is received that the comment was removed.**

### [Permissions](documentation/testing/test-cases/PostComment/delete/permissions.md)
