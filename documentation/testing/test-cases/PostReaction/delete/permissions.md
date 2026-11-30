## [Delete PostReaction](documentation/testing/test-cases/PostReaction/delete/permissions.md)

Cases covering removing reactions from Posts.

### Permissions

#### Pre-requisites

- [ ] User1 has been created and has made a PUBLIC feed post.
- [ ] User2 has been created and has liked User1's post.
- [ ] User3 has been created and has liked User1's post.

#### Reactions

- [ ] An unauthenticated visitor **cannot** remove a reaction.
- [ ] A user **can** remove their own reaction from a post they can view.
- [ ] A user **cannot** remove another user's reaction.
- [ ] A user **cannot** remove their reaction from a post they can no longer view (for example, after the post's author blocks them).
