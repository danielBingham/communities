## [Create PostComment](documentation/testing/test-cases/PostComment/create/permissions.md)

Cases covering making comments on posts.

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

- [ ] An unauthenticated visitor **cannot** comment on a PUBLIC feed post. (covered: integration)
- [ ] The author **can** comment on their own PUBLIC feed post. (covered: integration)
- [ ] A stranger **can** comment on another user's PUBLIC feed post. (covered: integration)
- [ ] A confirmed friend **can** comment on a PUBLIC feed post. (covered: integration)
- [ ] A user blocked by the author **cannot** comment on their PUBLIC feed post. (covered: integration)
- [ ] A user who has blocked the author **cannot** comment on their PUBLIC feed post. (covered: integration)
- [ ] A site moderator **can** comment on another user's PUBLIC feed post. (covered: integration)

#### PRIVATE feed posts

- [ ] The author **can** comment on their own PRIVATE feed post. (covered: integration)
- [ ] A confirmed friend **can** comment on a PRIVATE feed post. (covered: integration)
- [ ] A stranger **cannot** comment on another user's PRIVATE feed post. (covered: integration)
- [ ] A user with a pending friend request **cannot** comment on a PRIVATE feed post. (covered: integration)
- [ ] A user blocked by the author **cannot** comment on their PRIVATE feed post. (covered: integration)
- [ ] A site moderator **can** comment on another user's PRIVATE feed post. (covered: integration)

#### Group posts

Who can view a group post is in [Read GroupPost](documentation/testing/test-cases/GroupPost/read/permissions.md); a user who can view a group
post can comment on it.

- [ ] A non-member **can** comment on a post in a Public Group. (covered: integration)
- [ ] A non-member **cannot** comment on a post in a Private Group. (covered: integration)
- [ ] A member **can** comment on a post in their Private Group. (covered: integration)
- [ ] A banned member **cannot** comment on a post in the group they were banned from. (covered: integration)

#### Moderated posts

- [ ] A user **cannot** comment on a post that site moderators have removed. (covered: integration)
    - NOTE: This case covers an open question. Its test runs as a to-do until
      it's decided. See
      `documentation/issues/PostComment/question/should-a-removed-posts-comments-stay-open.md`.
