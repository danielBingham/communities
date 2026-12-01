## [Read User](documentation/testing/test-cases/User/read/permissions.md)

Cases covering viewing a user's profile and the fields that are disclosed to
each kind of viewer.

NOTE: This file is new.  It gives the manual counterparts for the
`GET /user/:id` Integration suite, which previously had no manual test case
definitions.

### Permissions

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created and is **not** friends with User1.
- [ ] User3 has been created and is friends with User1.
- [ ] User5 has been created and has not yet confirmed their email.
- [ ] User6 has been created and has been banned by a site moderator.
- [ ] User7 has been created and has had their profile rejected by a site moderator.
- [ ] User8 has been invited but has never registered.
- [ ] A user who has never set a profile picture has been created.
- [ ] A user who shares a friend with User1 has been created, with mutual
      friends enabled.
- [ ] A site moderator has been created.
- [ ] A site admin has been created.

#### Blocking

- [ ] A blocked user **cannot** view the blocker's profile. (covered: integration)
- [ ] A blocker **can** still view the profile of the user they blocked. (covered: integration)
- [ ] A blocker **can** still see the block in their relations. (covered: integration)
- [ ] A third party **can** still view the blocker's profile. (covered: integration)
- [ ] A third party **can** still view the blocked user's profile. (covered: integration)
- [ ] A blocked user **can** still view their own profile. (covered: integration)
- [ ] A site moderator **can** view a user who has blocked them. (covered: integration)

#### Site moderation

- [ ] A stranger **cannot** view a rejected profile. (covered: integration)
- [ ] A site moderator **can** view a rejected profile. (covered: integration)
- [ ] A rejected user **can** still view their own profile. (covered: integration)
- [ ] A rejected user's own email **is** still disclosed to themselves. (covered: integration)

#### Activity

- [ ] A user's last active time **is** disclosed to themselves. (covered: integration)
- [ ] A user's last active time **is not** disclosed to another user. (covered: integration)
