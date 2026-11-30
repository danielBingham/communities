## [Query UserRelationship](documentation/testing/test-cases/UserRelationship/query/permissions.md)

Cases covering the relationship list.

### Permissions

#### Pre-requisites

- [ ] User1 has been created, has friends, has sent and received friend
      requests, and has blocked User7.
- [ ] User2 has been created and is friends with User1.
- [ ] User3 has been created, isn't friends with User1, and shares no friends
      with User1.
- [ ] User4 has been created, isn't friends with User1, and is friends with User2.
- [ ] User5 has been created and has a pending friend request to User1.
- [ ] User6 has been created and has blocked User1.
- [ ] A site moderator has been created.
- [ ] User8's profile has been rejected by site moderators.

User1's "Who can view friends?" setting is changed between sections.

#### Your own friends list

- [ ] An unauthenticated visitor **cannot** view anyone's friends list. (covered: integration)
- [ ] A user **can** view their own friends list, including friend requests they've sent and received. (covered: integration)
- [ ] A user **can** see the users they've blocked in their own friends list. (covered: integration)
- [ ] A user **cannot** see a block against them in their own friends list. (covered: integration)
- [ ] A user **can** view their own friends list when another user has blocked them. (covered: integration)
- [ ] A user whose profile was rejected **can** view their own friends list. (covered: integration)

#### "Who can view friends?" set to "Only me"

- [ ] A confirmed friend **cannot** view the owner's friends list. (covered: integration)
- [ ] A stranger **cannot** view the owner's friends list. (covered: integration)

#### "Who can view friends?" set to "Friends"

- [ ] A confirmed friend **can** view the owner's friends list. (covered: integration)
- [ ] A user with a pending friend request, in either direction, **cannot** view the owner's friends list. (covered: integration)
- [ ] A stranger **cannot** view the owner's friends list. (covered: integration)
- [ ] A site moderator who isn't a friend **cannot** view the owner's friends list. (covered: integration)

#### "Who can view friends?" set to "Friends of friends"

- [ ] A confirmed friend **can** view the owner's friends list. (covered: integration)
- [ ] A stranger who shares a friend with the owner **can** view the owner's friends list. (covered: integration)
- [ ] A stranger with no friends in common **cannot** view the owner's friends list. (covered: integration)

#### "Who can view friends?" set to "Anyone"

- [ ] A stranger **can** view the owner's friends list. (covered: integration)
- [ ] A user with a pending friend request **can** view the owner's friends list. (covered: integration)
- [ ] A site moderator **can** view the owner's friends list. (covered: integration)
- [ ] A user blocked by the owner **cannot** view the owner's friends list. (covered: integration)
- [ ] A user who has blocked the owner **cannot** view the owner's friends list. (covered: integration)
- [ ] A user who hasn't confirmed their email **cannot** view the owner's friends list. (covered: integration)

#### What another user's friends list shows

- [ ] A user **can** see the owner's confirmed friendships. (covered: integration)
- [ ] A user **cannot** see the owner's pending friend requests. (covered: integration)
- [ ] A user **cannot** see the owner's friendship with someone the viewer has blocked. (covered: integration)
- [ ] A user **cannot** view the friends list of a user whose profile site moderators rejected. (covered: integration)
