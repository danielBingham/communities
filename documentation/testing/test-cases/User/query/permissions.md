## [Query User](documentation/testing/test-cases/User/query/permissions.md)

Cases covering searching for and browsing lists of users.

### Permissions

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created and is friends with User1.
- [ ] User3 has been created and is **not** friends with User1.
- [ ] User4 has been created and has a pending friend request to User1, and
      User1 has a pending friend request to User5.
- [ ] User6 has blocked User1, and User1 has blocked User7.
- [ ] User8 has been invited, User9 has registered but not confirmed their
      email, and User10 has been banned.
- [ ] User11's profile has been flagged, and User12's profile has been
      rejected by site moderators.
- [ ] A site moderator and a site admin have been created.

Each user a search can find is one the searcher can also view directly; see
[Read User](documentation/testing/test-cases/User/read/permissions.md).

#### Finding users

- [ ] An unauthenticated visitor **cannot** search for users. (covered: integration)
- [ ] A user **can** find themselves. (covered: integration)
- [ ] A user **can** find a stranger. (covered: integration)
- [ ] A user **can** find a friend. (covered: integration)
- [ ] A user **can** find a user they've sent a friend request to, or received one from. (covered: integration)
- [ ] A user **can** find a site moderator. (covered: integration)
- [ ] A site moderator **can** find a user. (covered: integration)

#### Blocks

- [ ] A user **cannot** find a user who has blocked them. (covered: integration)
- [ ] A user **can** find a user they have blocked. (covered: integration)
- [ ] A third party **can** find both the blocker and the blocked user. (covered: integration)
- [ ] A site moderator **can** find a user who has blocked them. (covered: integration)

#### Account status

- [ ] A user **cannot** find an invited user. (covered: integration)
- [ ] A user **cannot** find a user who hasn't confirmed their email. (covered: integration)
- [ ] A user **cannot** find a banned user. (covered: integration)
- [ ] A site moderator **cannot** find a banned user. (covered: integration)

#### Moderated profiles

- [ ] A user **can** find a flagged profile that hasn't been rejected. (covered: integration)
- [ ] A user **cannot** find a profile site moderators have rejected. (covered: integration)
- [ ] A site moderator **can** find a rejected profile. (covered: integration)
- [ ] A site admin **can** find a rejected profile. (covered: integration)
- [ ] A user whose profile was rejected **cannot** find themselves. (covered: integration)

#### The admin user list

- [ ] A site admin **can** list users with their account status. (covered: integration)
- [ ] A site moderator **cannot** list users with their account status. (covered: integration)
- [ ] A user **cannot** list users with their account status. (covered: integration)
- [ ] A site admin **can** see when each user was last active, and list them by it. (covered: integration)
- [ ] A user **cannot** list users by when they were last active. (covered: integration)

#### Mentions

- [ ] A user **cannot** search for people to mention in a comment on a group post they can't view. (covered: integration)

- [ ] A user **can** find their friends when searching for people to mention in a new feed post. (covered: integration)
- [ ] A user **cannot** find someone who isn't their friend when searching for people to mention in a new feed post. (covered: integration)
- [ ] A user **cannot** find anyone on either side of a block with them when searching for people to mention. (covered: integration)
- [ ] A user **cannot** find someone who can't see a post when searching for people to mention in a comment on it. (covered: integration)
