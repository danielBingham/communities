## [Read SiteModeration](documentation/testing/test-cases/SiteModeration/read/permissions.md)

Cases covering reading a single site moderation: whether something has been
flagged or removed, and the moderator's reason.

### Permissions

#### Pre-requisites

- [ ] User1 has been created and has made a PUBLIC and a PRIVATE feed post,
      and commented on the PUBLIC post. Each has been flagged.
- [ ] User1's profile has been flagged.
- [ ] User2 has been created and is friends with User1.
- [ ] User3 has been created and is **not** friends with User1.
- [ ] User4 has been created and has been blocked by User1.
- [ ] A Hidden Group has been created and flagged, and User5 is a member of it.
- [ ] A site moderator has been created.
- [ ] The `feat-408-flag-profiles-and-groups` feature is enabled.

Anyone who can see the flagged post, comment, group or profile can read its
moderation.

#### Posts

- [ ] An unauthenticated visitor **cannot** read a site moderation.
- [ ] A stranger **can** read the moderation of a PUBLIC post.
- [ ] A confirmed friend **can** read the moderation of a PRIVATE post.
- [ ] A stranger **cannot** read the moderation of a PRIVATE post.
- [ ] A site moderator **can** read the moderation of any post.

#### Comments

- [ ] A stranger **can** read the moderation of a comment they can see.
- [ ] A user blocked by the comment's author **cannot** read its moderation.

#### Groups

- [ ] A member **can** read the moderation of their Hidden Group.
- [ ] A non-member **cannot** read the moderation of a Hidden Group.

#### Profiles

- [ ] A stranger **can** read the moderation of a user's profile.
- [ ] A user blocked by the profile's owner **cannot** read its moderation.
