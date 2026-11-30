## [Query SiteModeration](documentation/testing/test-cases/SiteModeration/query/permissions.md)

Cases covering the admin moderation queue: everything flagged to the site
moderators that still needs a decision.

Deciding on a flag is covered in
[Update SiteModeration](documentation/testing/test-cases/SiteModeration/update/).

### Permissions

#### Pre-requisites

- [ ] User1 has been created, and one of User1's posts has been flagged.
- [ ] A site moderator has been created.
- [ ] A site admin has been created.

#### The moderation queue

- [ ] An unauthenticated visitor **cannot** list the moderation queue.
- [ ] A user **cannot** list the moderation queue.
- [ ] A site moderator **can** list the moderation queue.
- [ ] A site admin **can** list the moderation queue.
