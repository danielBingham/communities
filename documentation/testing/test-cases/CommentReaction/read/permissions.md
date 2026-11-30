## [Read CommentReaction](documentation/testing/test-cases/CommentReaction/read/permissions.md)

Cases covering who can see likes on PostComments.

### Permissions

#### Pre-requisites

- [ ] User1 has been created and has made a PUBLIC feed post.
- [ ] User2 has been created and has commented on User1's post.
- [ ] User3, User4 and User5 have been created and have each liked User2's
      comment.
- [ ] User4 has blocked User1, and User1 has blocked User5.

#### Likes

- [ ] A user **can** see the likes on a comment they can see. (covered: integration)
- [ ] A user **cannot** see a like from a user who has blocked them. (covered: integration)
- [ ] A user **cannot** see a like from a user they have blocked. (covered: integration)
- [ ] A user **can** see likes from users who aren't part of a block. (covered: integration)
- [ ] A user **cannot** see the likes on a comment on a post they can't view.
