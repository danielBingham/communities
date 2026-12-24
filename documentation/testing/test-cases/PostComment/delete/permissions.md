## [Delete PostComment](documentation/testing/test-cases/PostComment/delete/permissions.md)

Cases covering deleting comments on posts.

### Permissions

#### Pre-requisites

- [ ] User1 has been created and has made a PUBLIC feed post.
- [ ] User2 has been created and has commented on User1's post.
- [ ] User3 has been created.
- [ ] A site moderator has been created.
- [ ] A Private Group, Private Group, has been created with a post in it, and
      User2 has commented on that post as a member.
- [ ] A subgroup of Private Group, Private - Private Group, has been created
      with a post in it, and User2 has commented on that post as a member.
- [ ] User4 has been created and is a moderator of Private Group.
- [ ] User5 has been created and is an admin of Private Group.
- [ ] User6 has been created and is a member of Private Group.

#### Comments on feed posts

- [ ] An unauthenticated visitor **cannot** delete a comment. (covered: integration)
- [ ] The comment's author **can** delete their comment. (covered: integration)
- [ ] The post's author **cannot** delete another user's comment on their post. (covered: integration)
- [ ] Another user **cannot** delete a user's comment. (covered: integration)
- [ ] A site moderator **cannot** delete another user's comment on a feed post. (covered: integration)
- [ ] The comment's author **cannot** delete their comment once they can no longer view the post (for example, after the post's author blocks them). (covered: integration)

#### Comments on group posts

- [ ] The comment's author **can** delete their comment. (covered: integration)
- [ ] A Group Moderator **can** delete another user's comment. (covered: integration)
- [ ] A Group Admin **can** delete another user's comment. (covered: integration)
- [ ] A Member **cannot** delete another user's comment. (covered: integration)
- [ ] A site moderator **can** delete another user's comment on a group post. (covered: integration)

#### Comments on subgroup posts

- [ ] A Parent Group Admin **can** delete another user's comment. (covered: integration)
- [ ] A Parent Group Moderator **cannot** delete another user's comment. (covered: integration)
- [ ] A Parent Group Member **cannot** delete another user's comment. (covered: integration)
