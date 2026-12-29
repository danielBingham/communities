## [Read PostReaction](documentation/testing/test-cases/PostReaction/read/permissions.md)

Cases covering who can see the reactions on a post: the like and dislike
counts and the list of who reacted.

Reacting is covered in [Create PostReaction](documentation/testing/test-cases/PostReaction/create/). Likes
on comments are covered in [Read CommentReaction](documentation/testing/test-cases/CommentReaction/read/).

### Permissions

#### Pre-requisites

- [ ] User1 has been created and has made a PUBLIC and a PRIVATE feed post,
      and each has reactions.
- [ ] User2 has been created and is friends with User1.
- [ ] User3 has been created and is **not** friends with User1.
- [ ] User4 and User5 have reacted to User1's PUBLIC post; User2 has blocked
      User4, and User5 has blocked User2.
- [ ] A site moderator has been created, and has blocked User4.

#### Reactions

- [ ] A user who can view a post **can** see its reactions and who made them.
- [ ] A user who can't view a post **cannot** see its reactions.
- [ ] A user **cannot** see a reaction from a user they have blocked. (covered: integration)
- [ ] A user **cannot** see a reaction from a user who has blocked them. (covered: integration)
- [ ] A user **can** see reactions from users who aren't part of a block with them. (covered: integration)
- [ ] A site moderator **can** see a reaction from a user they have a block with. (covered: integration)
