## [Update Post](documentation/testing/test-cases/Post/update/smoke-test.md)

Test cases related to editing posts.

Editing posts made to a group is covered separately in
[Update GroupPost](documentation/testing/test-cases/GroupPost/update/).

The links and sample media are the ones [Create Post](documentation/testing/test-cases/Post/create/)
uses.

### Smoke Test

#### Pre-requisites

- [ ] User1 has been created.
- [ ] Sample images are available to upload.

#### Cases

- [ ] As a user, I can edit the text of my post. (covered: e2e)
    - As User1:
        - Create a post with text and an image.
        - Edit the post and change the text.  Save the edit.
            - **Confirm post updated appropriately.**
