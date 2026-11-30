## [Read LinkPreview](documentation/testing/test-cases/LinkPreview/read/permissions.md)

Cases covering viewing a link preview on a post.

### Permissions

#### Pre-requisites

- [ ] User1 has been created and has made a PRIVATE feed post with a link preview.
- [ ] User2 has been created and is **not** friends with User1.

Link previews hold only what the linked page publishes, so any user can read
one by its id. Who can see a post, and so its preview, is in
[Read Post](documentation/testing/test-cases/Post/read/permissions.md).

#### Link previews

- [ ] An unauthenticated visitor **cannot** read a link preview.
- [ ] A user **can** read any link preview by its id.
- [ ] A stranger **cannot** see the preview on another user's PRIVATE post in the feed.
