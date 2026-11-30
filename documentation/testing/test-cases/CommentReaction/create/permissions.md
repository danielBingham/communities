## [Create CommentReaction](documentation/testing/test-cases/CommentReaction/create/permissions.md)

Cases covering liking PostComments.

### Permissions

#### Pre-requisites

- [ ] User1 has been created and has made a PUBLIC and a PRIVATE feed post.
- [ ] User2 has been created, is friends with User1, and has commented on both
      of User1's posts.
- [ ] User3 has been created and is **not** friends with User1.
- [ ] User4 has been created and has been blocked by User2.
- [ ] User5 has been created and has blocked User2.

#### Comments

- [ ] An unauthenticated visitor **cannot** like a comment. (covered: integration)
- [ ] A user **can** like a comment on a post they can view. (covered: integration)
- [ ] The post's author **can** like other users' comments on their post. (covered: integration)
- [ ] The comment's author **cannot** like their own comment. (covered: integration)
- [ ] A user **cannot** like a comment on a post they can't view. (covered: integration)
- [ ] A user blocked by the comment's author **cannot** like their comment. (covered: integration)
- [ ] A user who has blocked the comment's author **cannot** like their comment. (covered: integration)
