## [Query PostComment: A User's Comments](documentation/testing/test-cases/PostComment/query/smoke-test.md)

Cases covering the list of one user's comments on their admin page: Admin,
then Users, then the user, then "Comments".

Comments on a post are covered in
[Read PostComment](documentation/testing/test-cases/PostComment/read/). That likes are hidden on this list
is covered in [Read CommentReaction](documentation/testing/test-cases/CommentReaction/read/).

### Smoke Test

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created, is friends with User1, and has made a PUBLIC
      and a PRIVATE feed post.
- [ ] A Private Group, Private Group, has been created with a post in it, and
      User1 is a member.
- [ ] User1 has commented on both of User2's posts and on the post in Private
      Group.
- [ ] A site admin has been created.

#### Cases

- [ ] As a site admin, I can see all of a user's comments.
    - As the site admin:
        - Go to Admin, click "Users", and click User1's ID.
        - Click "Comments".
            - **Confirm all three of User1's comments are listed, including those on User2's PRIVATE post and in Private Group.**
