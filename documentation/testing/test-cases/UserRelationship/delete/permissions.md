## [Delete UserRelationship](documentation/testing/test-cases/UserRelationship/delete/permissions.md)

Cases covering rejecting and cancelling friend requests, and removing friends.

### Permissions

#### Pre-requisites

- [ ] User1 has been created and has sent User2 a friend request.
- [ ] User3 has been created and is friends with User1.
- [ ] User4 has been created.
- [ ] User1 has blocked User5.

#### Friend requests

- [ ] An unauthenticated visitor **cannot** remove a relationship.
- [ ] The sender of a friend request **can** cancel it.
- [ ] The recipient of a friend request **can** reject it.
- [ ] A third party **cannot** remove a friend request between two other users.

#### Friendships

- [ ] Either friend **can** remove the friendship.
- [ ] A third party **cannot** remove a friendship between two other users.

#### Blocks

- [ ] The blocker **can** remove their block.
- [ ] The blocked user **cannot** remove the block.
