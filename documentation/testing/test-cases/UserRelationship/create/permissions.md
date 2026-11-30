## [Create UserRelationship](documentation/testing/test-cases/UserRelationship/create/permissions.md)

Cases covering sending friend requests and blocking users.

### Permissions

#### Pre-requisites

- [ ] User1, User2 and User3 have been created.
- [ ] User4 has been created and is friends with User1.
- [ ] User5 has been created and has sent User1 a friend request.
- [ ] User6 has blocked User1, and User1 has blocked User7.

#### Friend requests

- [ ] An unauthenticated visitor **cannot** send a friend request.
- [ ] A user **can** send a friend request to a stranger.
- [ ] A user **cannot** send a friend request on behalf of another user.
- [ ] A user **cannot** send a friend request to themselves.
- [ ] A user who has received a friend request **can** send one back, which confirms the friendship.
- [ ] A user **cannot** create a confirmed friendship without the other user accepting.
- [ ] A user **cannot** send a friend request to a user who has blocked them.
- [ ] A user **cannot** send a friend request to a user they have blocked.

#### Blocking

- [ ] A user **can** block a stranger.
- [ ] A user **can** block a friend, which replaces the friendship. (covered: integration)
- [ ] A user **can** block a user who sent them a friend request.
- [ ] A user **cannot** block a user who has blocked them.
- [ ] A user **cannot** block a user on behalf of another user.
