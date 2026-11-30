## [Create PostReaction](documentation/testing/test-cases/PostReaction/create/permissions.md)

Cases covering reacting to Posts.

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
- [ ] One of User1's posts has been removed by a site moderator.

#### PUBLIC feed posts

- [ ] An unauthenticated visitor **cannot** react to a PUBLIC feed post.
- [ ] The author **can** react to their own PUBLIC feed post.
- [ ] A stranger **can** react to another user's PUBLIC feed post.
- [ ] A confirmed friend **can** react to a PUBLIC feed post.
- [ ] A user blocked by the author **cannot** react to their PUBLIC feed post.
- [ ] A user who has blocked the author **cannot** react to their PUBLIC feed post.
- [ ] A site moderator **can** react to another user's PUBLIC feed post.

#### PRIVATE feed posts

- [ ] The author **can** react to their own PRIVATE feed post.
- [ ] A confirmed friend **can** react to a PRIVATE feed post.
- [ ] A stranger **cannot** react to another user's PRIVATE feed post.
- [ ] A user with a pending friend request **cannot** react to a PRIVATE feed post.
- [ ] A user blocked by the author **cannot** react to their PRIVATE feed post.
- [ ] A site moderator **can** react to another user's PRIVATE feed post.

#### Group posts

Who can view a group post is in [Read GroupPost](documentation/testing/test-cases/GroupPost/read/permissions.md); a user who can view a group
post can react to it.

- [ ] A non-member **can** react to a post in a Public Group.
- [ ] A non-member **cannot** react to a post in a Private Group.
- [ ] A member **can** react to a post in their Private Group.
- [ ] A banned member **cannot** react to a post in the group they were banned from.

#### Moderated posts

- [ ] A user **cannot** react to a post that site moderators have removed.
