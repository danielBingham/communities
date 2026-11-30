## [Update PostReaction](documentation/testing/test-cases/PostReaction/update/permissions.md)

Cases covering updating reactions to Posts.

### Permissions

#### Pre-requisites

- [ ] User1 has been created and has made a PUBLIC feed post.
- [ ] User2 has been created and has liked User1's post.
- [ ] User3 has been created and has liked User1's post.

#### Reactions

- [ ] An unauthenticated visitor **cannot** change a reaction.
- [ ] A user **can** change their own reaction to a post they can view.
- [ ] A user **cannot** change another user's reaction.
- [ ] A user **cannot** change their reaction to a post they can no longer view (for example, after the post's author blocks them).
