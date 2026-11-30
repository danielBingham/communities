## [Delete Post](documentation/testing/test-cases/Post/delete/smoke-test.md)

Test cases related to deleting posts.

Deleting posts made to a group is covered separately in
[Delete GroupPost](documentation/testing/test-cases/GroupPost/delete/).

The links and sample media are the ones [Create Post](documentation/testing/test-cases/Post/create/)
uses.

### Smoke Test

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created and is friends with User1.
- [ ] Sample images are available to upload.

#### Cases

- [ ] As a user, I can delete a private post with an image. (covered: e2e)
    - As User1:
        - Create a private post with an image.
    - As User2:
        - Comment and react to the post.
    - As User1:
        - Delete the post.
        - Attempt to view the post.
            - **Confirm it's gone.**
    - As User2:
        - Attempt to view the post.
            - **Confirm it's gone.**
