## [Delete CommentReaction](documentation/testing/test-cases/CommentReaction/delete/permissions.md)

Cases covering removing likes from PostComments.

### Permissions

#### Pre-requisites

- [ ] User1 has been created and has made a PUBLIC feed post.
- [ ] User2 has been created and has commented on User1's post.
- [ ] User3 and User4 have been created and have each liked User2's comment.

#### Likes

- [ ] An unauthenticated visitor **cannot** remove a like. (covered: integration)
- [ ] A user **can** remove their own like. (covered: integration)
- [ ] A user **cannot** remove another user's like. (covered: integration)
- [ ] A user **cannot** remove their like from a comment they can no longer see (for example, after the comment's author blocks them).
