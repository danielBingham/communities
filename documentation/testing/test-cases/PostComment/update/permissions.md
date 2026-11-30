## [Update PostComment](documentation/testing/test-cases/PostComment/update/permissions.md)

Cases covering editing comments on posts.

### Permissions

#### Pre-requisites

- [ ] User1 has been created and has made a PUBLIC feed post.
- [ ] User2 has been created and has commented on User1's post.
- [ ] User3 has been created.
- [ ] A site moderator has been created.
- [ ] A Private Group, Private Group, has been created with a post in it, and
      User2 has commented on that post as a member.
- [ ] User4 has been created and is a moderator of Private Group.
- [ ] User5 has been created and is an admin of Private Group.

#### Comments on feed posts

- [ ] An unauthenticated visitor **cannot** edit a comment.
- [ ] The comment's author **can** edit their comment.
- [ ] The post's author **cannot** edit another user's comment on their post.
- [ ] Another user **cannot** edit a user's comment.
- [ ] A site moderator **cannot** edit another user's comment.
- [ ] The comment's author **cannot** edit their comment once they can no longer view the post (for example, after the post's author blocks them).

#### Comments on group posts

- [ ] The comment's author **can** edit their comment.
- [ ] A Group Moderator **cannot** edit another user's comment.
- [ ] A Group Admin **cannot** edit another user's comment.
- [ ] The comment's author **cannot** edit their comment after being banned from the group.
