## [Read PostComment](documentation/testing/test-cases/PostComment/read/permissions.md)

Cases covering who can and cannot see post comments.

### Permissions

#### Pre-requisites

- [ ] User1 has been created and has made a PUBLIC and a PRIVATE feed post.
- [ ] User2 has been created and is friends with User1.
- [ ] User3 has been created and is **not** friends with User1.
- [ ] User4 has been created and has been blocked by User1.
- [ ] User5 has been created and has blocked User1.
- [ ] User6 has been created and has a pending friend request to User1.
- [ ] A site moderator has been created.

- [ ] A Public Group, Public Group, and a Private Group, Private Group, have
      been created, each with a post in it.
- [ ] User7 has been created and is a member of Private Group.
- [ ] User8 has been created and has been banned from Public Group and
      Private Group.
- [ ] User2, User3 and User4 have each commented on User1's PUBLIC feed post.

#### PUBLIC feed posts

- [ ] An unauthenticated visitor **cannot** read the comments on a PUBLIC feed post. (covered: integration)
- [ ] The author **can** read the comments on their own PUBLIC feed post. (covered: integration)
- [ ] A stranger **can** read the comments on another user's PUBLIC feed post. (covered: integration)
- [ ] A confirmed friend **can** read the comments on a PUBLIC feed post. (covered: integration)
- [ ] A user blocked by the author **cannot** read the comments on their PUBLIC feed post. (covered: integration)
- [ ] A user who has blocked the author **cannot** read the comments on their PUBLIC feed post. (covered: integration)
- [ ] A site moderator **can** read the comments on another user's PUBLIC feed post. (covered: integration)

#### PRIVATE feed posts

- [ ] The author **can** read the comments on their own PRIVATE feed post. (covered: integration)
- [ ] A confirmed friend **can** read the comments on a PRIVATE feed post. (covered: integration)
- [ ] A stranger **cannot** read the comments on another user's PRIVATE feed post. (covered: integration)
- [ ] A user with a pending friend request **cannot** read the comments on a PRIVATE feed post. (covered: integration)
- [ ] A user blocked by the author **cannot** read the comments on their PRIVATE feed post. (covered: integration)
- [ ] A site moderator **can** read the comments on another user's PRIVATE feed post. (covered: integration)

#### Group posts

Who can view a group post is in [Read GroupPost](documentation/testing/test-cases/GroupPost/read/permissions.md); a user who can view a group
post can read the comments on it.

- [ ] A non-member **can** read the comments on a post in a Public Group. (covered: integration)
- [ ] A non-member **cannot** read the comments on a post in a Private Group. (covered: integration)
- [ ] A member **can** read the comments on a post in their Private Group. (covered: integration)
- [ ] A banned member **cannot** read the comments on a post in the group they were banned from. (covered: integration)

#### Comments from blocked users

- [ ] A user **cannot** see a comment from a user who has blocked them. (covered: integration)
- [ ] A user **cannot** see a comment from a user they have blocked. (covered: integration)
- [ ] A user **can** see comments from users who aren't part of a block. (covered: integration)
- [ ] A site moderator **can** see a comment from a user they have a block with. (covered: integration)
    - NOTE: This case covers a current bug. Its tests run as to-dos until the
      bug is fixed.
