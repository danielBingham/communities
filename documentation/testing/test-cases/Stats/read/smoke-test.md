## [Read Stats: Admin Dashboard](documentation/testing/test-cases/Stats/read/smoke-test.md)

Cases covering the admin dashboard, which shows platform stats: the users
active right now, and charts of active users by day and by month (in UTC),
and of new users, new posts and moderation requests by month.

### Smoke Test

#### Pre-requisites

- [ ] A site admin has been created.

#### Cases

- [ ] As a site admin, I can see the platform stats.
    - As the site admin:
        - Go to Admin.
            - **Confirm a "Currently Active Users" row runs across the top, with a count of at least one (you).**
            - **Confirm the Dashboard shows the cards "Users per Month", "Daily Active Users", "Monthly Active Users", "Posts Per Month" and "Moderation Requests per Month", each with a column chart: time along the bottom, the count up the side.**
            - **Confirm "Daily Active Users" has a column for each of the last 30 days, and the monthly charts one for each month, with today's or this month's column (in UTC) drawn as a lighter outline.**
        - Hover over a column in each chart.
            - **Confirm a tooltip shows its count and its day or month, with "(so far)" for today or this month.**
        - Open a chart's "Table".
            - **Confirm it lists the chart's days or months, newest first, each with its count.**
