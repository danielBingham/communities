## [Update UserRelationship](documentation/testing/test-cases/UserRelationship/update/permissions.md)

Cases covering accepting friend requests.

### Permissions

#### Pre-requisites

- [ ] User1 has been created and has sent User2 a friend request.
- [ ] User3 has been created.
- [ ] User4 has blocked User1.

#### Friend requests

- [ ] An unauthenticated visitor **cannot** accept a friend request.
- [ ] The recipient of a friend request **can** accept it.
- [ ] The sender of a friend request **cannot** accept it for the recipient.
- [ ] A third party **cannot** accept a friend request between two other users.
- [ ] Neither user **can** change a block into a friendship.
