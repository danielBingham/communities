## [Delete PostComment](documentation/testing/test-cases/PostComment/delete/full-regression.md)

Cases covering deleting comments on posts.

### [Smoke Test](documentation/testing/test-cases/PostComment/delete/smoke-test.md)

### Full Regression

#### Pre-requisites

- [ ] User1 has been created and has created a public post.
- [ ] User2 has been created.
- [ ] User3 has been created and has made two PUBLIC feed posts, an older
      one and a newer one.
- [ ] User4 has been created, has commented twice on User3's older post and
      once on the newer one.
- [ ] A Public Group, Public Group, has been created with a post in it.
- [ ] User5 has been created and is a moderator of Public Group.
- [ ] User6 has been created, is a member of Public Group, and has commented
      on its post.

The app only offers "Delete" on your own comments, so a group moderator
deleting someone else's comment uses the API.

#### Cases

- [ ] As a user, I'm asked to confirm before a comment is deleted. (covered: e2e)
    - As User2:
        - Comment on User1's post.
        - Choose "delete" from the comment's menu.
            - **Confirm you're asked whether you're sure.**
        - Click "Cancel".
            - **Confirm the comment is still there, after a reload too.**

- [ ] As a user mentioned in a deleted comment, I can still view the post from the notification. (covered: e2e)
    - As User2:
        - Comment on User1's post, mentioning User1.
        - Delete the comment.
    - As User1:
        - Click on the mention notification.
            - **Confirm it shows the post, but the comment is gone.**

#### Activity

- [ ] As a user, deleting comments lowers the post's activity for sorting. (partially covered: integration)
    - The integration tests check the post's activity. The order of the feed is still checked by hand.
    - As User3:
        - Sort your feed by "Most Activity".
            - **Confirm the older post comes before the newer one.**
    - As User4:
        - Delete both of your comments on User3's older post.
    - As User3:
        - Reload your feed, still sorted by "Most Activity".
            - **Confirm the newer post now comes before the older one.**

#### Group posts

- [ ] As a group moderator, I can delete a member's comment on a group post, and its author is notified. (covered: integration)
    - NOTE: This case covers a current bug: the notification is never sent.
      Its test runs as a to-do until the bug is fixed.
    - As User5:
        - Request to delete User6's comment.
            - **Confirm the comment is deleted.**
    - As User6:
        - **Confirm a notification is received that the comment was removed.**

### [Permissions](documentation/testing/test-cases/PostComment/delete/permissions.md)
