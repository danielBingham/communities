## [Read Post](documentation/testing/test-cases/Post/read/permissions.md)

Cases covering reading posts and post visibility permissions.

Posts made to a group are covered separately in
[Read GroupPost](documentation/testing/test-cases/GroupPost/read/).

### Permissions

#### Pre-requisites

- [ ] User1 has been created and has made a PUBLIC and a PRIVATE feed post.
- [ ] User2 has been created and is friends with User1.
- [ ] User3 has been created and is **not** friends with User1.
- [ ] User4 has been created and has been blocked by User1.
- [ ] User5 has been created and has a pending friend request to User1.
- [ ] A site moderator has been created.
- [ ] Sample images are available to upload.

#### Cases

- [ ] A user **can** see a public post. (covered: e2e, integration)
- [ ] A friend of a user **can** see that user's private post. (covered: e2e, integration)
- [ ] A stranger **cannot** see a user's private post. (covered: e2e, integration)

#### PUBLIC posts to a user's feed

- [ ] Anyone **can** view another user's PUBLIC post. (covered: integration)
- [ ] A confirmed friend **can** view a PUBLIC post. (covered: integration)
- [ ] A blocked user **cannot** view even a PUBLIC post. (covered: integration)

#### PRIVATE posts to a user's feed

- [ ] A stranger **cannot** view another user's PRIVATE post. (covered: integration)
- [ ] A confirmed friend **can** view a PRIVATE post. (covered: integration)
- [ ] A user with a pending friend request **cannot** view a PRIVATE post. (covered: integration)
- [ ] A blocked user **cannot** view a PRIVATE post. (covered: integration)
- [ ] A site moderator **can** view another user's PRIVATE post. (covered: integration)
