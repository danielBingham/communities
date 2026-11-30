## [Read News](documentation/testing/test-cases/News/read/full-regression.md)

Cases covering News: the posts site admins publish on the public News page at
`/about/news`.

### [Manual Regression](documentation/testing/test-cases/News/read/manual-regression.md)

### Full Regression

#### Pre-requisites

- [ ] A news post has been published.
- [ ] User1 has been created.
- [ ] A site admin has been created.

#### Cases

- [ ] As a visitor without an account, I can read a news post. (covered: integration)
    - As an unauthenticated visitor:
        - Request the post by its URL.
            - **Confirm it's returned.**

- [ ] As a user or a site admin, I can read a news post. (covered: integration)
    - As User1, then as the site admin:
        - Request the post by its URL.
            - **Confirm it's returned.**

- [ ] As anyone, a news post that doesn't exist is not found. (covered: integration)
    - As User1:
        - Request a news URL that doesn't exist, then one named after a property every object has (such as `constructor`).
            - **Confirm a not found result for each.**

### [Permissions](documentation/testing/test-cases/News/read/permissions.md)
