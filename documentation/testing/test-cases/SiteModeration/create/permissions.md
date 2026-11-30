## [Create SiteModeration](documentation/testing/test-cases/SiteModeration/create/permissions.md)

Test cases related to SiteModeration creation.  Who can flag posts and
comments for site moderation?

### Permissions

#### Pre-requisites

- [ ] User1 has been created and has made a PUBLIC and a PRIVATE feed post.
- [ ] User2 has been created and has commented on User1's PUBLIC post.
- [ ] User3 has been created and is **not** friends with User1.
- [ ] User4 has been created and has been blocked by User1.
- [ ] A Private Group and a Hidden Group have been created.
- [ ] A site moderator has been created.

#### Posts

- [ ] An unauthenticated visitor **cannot** flag anything.
- [ ] A user **can** flag a post they can view.
- [ ] A user **cannot** flag a post they can't view.
- [ ] A user **cannot** flag a post on behalf of another user.

#### Comments

- [ ] A user **can** flag a comment they can see.
- [ ] A user **cannot** flag a comment from a user who has blocked them.
- [ ] A user **cannot** flag a comment on a post they can't view.

#### Groups

- [ ] A non-member **can** flag a Private Group.
- [ ] A non-member **cannot** flag a Hidden Group.

#### Profiles

- [ ] A user **can** flag another user's profile.
- [ ] A user **cannot** flag their own profile.
- [ ] A user **cannot** flag the profile of a user who has blocked them.

#### Moderating

- [ ] A user **cannot** approve or reject something while flagging it.
- [ ] A site moderator **cannot** approve or reject something while flagging it.
