## [Query PostComment: A User's Comments](documentation/testing/test-cases/PostComment/query/permissions.md)

Cases covering the list of one user's comments on their admin page: Admin,
then Users, then the user, then "Comments".

Comments on a post are covered in
[Read PostComment](documentation/testing/test-cases/PostComment/read/). That likes are hidden on this list
is covered in [Read CommentReaction](documentation/testing/test-cases/CommentReaction/read/).

### Permissions

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created, is friends with User1, and has made a PUBLIC
      and a PRIVATE feed post.
- [ ] A Private Group, Private Group, has been created with a post in it, and
      User1 is a member.
- [ ] User1 has commented on both of User2's posts and on the post in Private
      Group.
- [ ] A site moderator and a site admin have been created.

#### A user's comments

- [ ] An unauthenticated visitor **cannot** list a user's comments in the admin.
- [ ] A user **cannot** list another user's comments in the admin.
- [ ] A user **cannot** list their own comments in the admin.
- [ ] A site moderator **can** list a user's comments, including those on PRIVATE posts and in Private Groups.
- [ ] A site admin **can** list a user's comments.
