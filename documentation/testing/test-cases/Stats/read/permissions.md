## [Read Stats: Admin Dashboard](documentation/testing/test-cases/Stats/read/permissions.md)

Cases covering the admin dashboard, which shows platform stats: the users
active right now, and charts of active users by day and by month (in UTC),
and of new users, new posts and moderation requests by month.

### Permissions

#### Pre-requisites

- [ ] User1 has been created.
- [ ] A site moderator and a site admin have been created.

#### Site stats

- [ ] An unauthenticated visitor **cannot** read the site stats. (covered: integration)
- [ ] A user **cannot** read the site stats. (covered: integration)
- [ ] A site moderator **cannot** read the site stats. (covered: integration)
- [ ] A site admin **can** read the site stats. (covered: integration)
