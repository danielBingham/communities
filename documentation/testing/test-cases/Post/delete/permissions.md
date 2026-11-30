## [Delete Post](documentation/testing/test-cases/Post/delete/permissions.md)

Test cases related to deleting posts.

Deleting posts made to a group is covered separately in
[Delete GroupPost](documentation/testing/test-cases/GroupPost/delete/).

The links and sample media are the ones [Create Post](documentation/testing/test-cases/Post/create/)
uses.

### Permissions

#### Pre-requisites

- [ ] User1 has been created and has made a PUBLIC and a PRIVATE feed post.
- [ ] User2 has been created and is friends with User1.
- [ ] User3 has been created and is **not** friends with User1.
- [ ] User4 has been created and has been blocked by User1.
- [ ] A site moderator has been created.
- [ ] Sample images and links are available to attach.

#### Permissions

- [ ] An author **can** delete their own PUBLIC feed post. (covered: integration)
- [ ] An author **can** delete their own PRIVATE feed post. (covered: integration)
- [ ] A stranger **cannot** delete another user's PUBLIC feed post. (covered: integration)
- [ ] A stranger **cannot** delete another user's PRIVATE feed post. (covered: integration)
- [ ] A confirmed friend **cannot** delete another user's PRIVATE feed post. (covered: integration)
- [ ] A blocked user **cannot** delete another user's PUBLIC feed post. (covered: integration)
- [ ] A site moderator **cannot** delete another user's PRIVATE feed post. (covered: integration)
