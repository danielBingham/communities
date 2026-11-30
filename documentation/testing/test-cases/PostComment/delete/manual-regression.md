## [Delete PostComment](documentation/testing/test-cases/PostComment/delete/manual-regression.md)

Cases covering deleting comments on posts.

### [Smoke Test](documentation/testing/test-cases/PostComment/delete/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] User1 has been created and has created a public post.
- [ ] User2 has been created.
- [ ] User3 has been created and has made two PUBLIC feed posts, an older
      one and a newer one.
- [ ] User4 has been created, has commented twice on User3's older post and
      once on the newer one.

#### Cases

- [ ] As a user mentioned in a deleted comment, I can still view the post from the notification.
    - As User2:
        - Comment on User1's post, mentioning User1.
        - Delete the comment.
    - As User1:
        - Click on the mention notification.
            - **Confirm it shows the post, but the comment is gone.**

#### Activity

- [ ] As a user, deleting comments lowers the post's activity for sorting.
    - As User3:
        - Sort your feed by "Most Activity".
            - **Confirm the older post comes before the newer one.**
    - As User4:
        - Delete both of your comments on User3's older post.
    - As User3:
        - Reload your feed, still sorted by "Most Activity".
            - **Confirm the newer post now comes before the older one.**
