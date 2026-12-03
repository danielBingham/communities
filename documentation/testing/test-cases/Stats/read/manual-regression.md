## [Read Stats: Admin Dashboard](documentation/testing/test-cases/Stats/read/manual-regression.md)

Cases covering the admin dashboard, which shows platform stats: the users
active right now, and charts of active users by day and by month (in UTC),
and of new users, new posts and moderation requests by month.

### [Smoke Test](documentation/testing/test-cases/Stats/read/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] User1 has been created, and hasn't used the app today (in UTC).
- [ ] A site admin has been created.

#### Cases

- [ ] As a site admin, the dashboard counts new posts.
    - As the site admin:
        - Go to Admin and note the "Posts Per Month" count for the current
          month (in UTC): hover over the last column, or open the chart's
          "Table".
    - As User1:
        - Make a post.
    - As the site admin:
        - Reload the Dashboard.
            - **Confirm the current month's "Posts Per Month" count has gone up by one.**

- [ ] As a site admin, the dashboard counts a user as active once a day and once a month, however many devices they use. (covered: integration)
    - As the site admin:
        - Go to Admin and note "Currently Active Users", and the counts for today and this month in the "Daily Active Users" and "Monthly Active Users" charts (hover over the last column, or open the chart's "Table").
    - As User1:
        - Log in on the web, and leave the app open.
    - As the site admin:
        - Reload the Dashboard.
            - **Confirm "Currently Active Users" has gone up by one.**
            - **Confirm today's "Daily Active Users" and this month's "Monthly Active Users" have each gone up by one.**
    - As User1:
        - Log in on the iOS or Android app too.
    - As the site admin:
        - Reload the Dashboard.
            - **Confirm today's and this month's counts haven't changed.**

- [ ] As a site admin, I can read the charts with the keyboard.
    - As the site admin:
        - Go to Admin, and press Tab until the "Daily Active Users" chart is focused.
            - **Confirm the newest day's tooltip shows.**
        - Press the left arrow key, then Home, then End.
            - **Confirm the tooltip moves to the day before, then the oldest day, then back to today.**
        - Press Tab.
            - **Confirm the tooltip goes away.**

- [ ] As a site admin, a user stops being currently active once they close the app.
    - As User1:
        - Close the app on every device.
    - As the site admin:
        - Wait 10 minutes, then reload the Dashboard.
            - **Confirm "Currently Active Users" has gone back down by one.**
            - **Confirm today's "Daily Active Users" count hasn't changed.**

- [ ] As a user, I can't reach the admin pages.
    - As User1:
        - Go to `/admin`.
            - **Confirm the app takes you to the home page.**
