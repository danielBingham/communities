## [Read Stats: Admin Dashboard](documentation/testing/test-cases/Stats/read/smoke-test.md)

Cases covering the admin dashboard, which shows platform stats: the users
active right now, active users by day and by month (in UTC, by platform),
and new users, new posts and moderation requests by month.

### Smoke Test

#### Pre-requisites

- [ ] A site admin has been created.

#### Cases

- [ ] As a site admin, I can see the platform stats.
    - As the site admin:
        - Go to Admin.
            - **Confirm the Dashboard shows, with the cards "Users per Month", "Daily Active Users", "Monthly Active Users", "Posts Per Month" and "Moderation Requests per Month".**
            - **Confirm the "Users per Month", "Posts Per Month" and "Moderation Requests per Month" cards list months with a count for each, newest first.**
            - **Confirm a "Currently Active Users" row runs across the top, with a count of at least one (you).**
            - **Confirm the "Daily Active Users" card lists the last 30 days, newest first, today's (in UTC) marked "(so far)", each with a count and its counts by platform.**
            - **Confirm the "Monthly Active Users" card lists months, newest first, this month marked "(so far)", each with a count and its counts by platform.**
