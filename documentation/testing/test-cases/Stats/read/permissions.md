## [Read Stats: Admin Dashboard](documentation/testing/test-cases/Stats/read/permissions.md)

Cases covering the admin dashboard, which shows platform stats by month: new
users, new posts and moderation requests.

### Permissions

#### Pre-requisites

- [ ] User1 has been created.
- [ ] A site moderator and a site admin have been created.

#### Site stats

- [ ] An unauthenticated visitor **cannot** read the site stats.
- [ ] A user **cannot** read the site stats.
- [ ] A site moderator **cannot** read the site stats.
- [ ] A site admin **can** read the site stats.
