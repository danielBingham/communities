## [Update SiteModeration](documentation/testing/test-cases/SiteModeration/update/permissions.md)

Test cases related to SiteModeration updating.  Who can act on posts and
comments that have been flagged for site moderation?

### Permissions

#### Pre-requisites

- [ ] User1 has been created and has flagged a post, a comment, a group and a
      profile.
- [ ] User2 has been created.
- [ ] A site moderator, Moderator1, and a second site moderator, Moderator2,
      have been created.
- [ ] A site admin has been created.

#### The moderation queue

- [ ] An unauthenticated visitor **cannot** view the moderation queue.
- [ ] A user **cannot** view the moderation queue.
- [ ] A site moderator **can** view the moderation queue.

#### Moderating

- [ ] A user **cannot** approve or reject a flag.
- [ ] A site moderator **can** approve or reject a flagged post, comment, group or profile.
- [ ] A site admin **can** approve or reject a flag.
- [ ] A site moderator **cannot** approve or reject a flag as another moderator.
