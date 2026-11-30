## [Read Stats: Admin Dashboard](documentation/testing/test-cases/Stats/read/smoke-test.md)

Cases covering the admin dashboard, which shows platform stats by month: new
users, new posts and moderation requests.

### Smoke Test

#### Pre-requisites

- [ ] A site admin has been created.

#### Cases

- [ ] As a site admin, I can see the platform stats.
    - As the site admin:
        - Go to Admin.
            - **Confirm the Dashboard shows, with the cards "Users per Month", "Daily Active Users", "Monthly Active Users", "Posts Per Month" and "Moderation Requests per Month".**
            - **Confirm the "Users per Month", "Posts Per Month" and "Moderation Requests per Month" cards list months with a count for each, newest first.**
