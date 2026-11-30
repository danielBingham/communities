## [Read Stats: Admin Dashboard](documentation/testing/test-cases/Stats/read/manual-regression.md)

Cases covering the admin dashboard, which shows platform stats by month: new
users, new posts and moderation requests.

### [Smoke Test](documentation/testing/test-cases/Stats/read/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] User1 has been created.
- [ ] A site admin has been created.

#### Cases

- [ ] As a site admin, the dashboard counts new posts.
    - As the site admin:
        - Go to Admin and note the "Posts Per Month" count for the current
          month (in UTC).
    - As User1:
        - Make a post.
    - As the site admin:
        - Reload the Dashboard.
            - **Confirm the current month's "Posts Per Month" count has gone up by one.**

- [ ] As a user, I can't reach the admin pages.
    - As User1:
        - Go to `/admin`.
            - **Confirm the app takes you to the home page.**
