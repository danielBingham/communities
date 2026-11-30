## [Read News](documentation/testing/test-cases/News/read/manual-regression.md)

Cases covering News: the posts site admins publish on the public News page at
`/about/news`.

### [Smoke Test](documentation/testing/test-cases/News/read/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] A news post has been published.
- [ ] User1 has been created.
- [ ] A site admin has been created.

#### Cases

- [ ] As a site admin, I can go straight from a news post to editing it.
    - As the site admin:
        - Open the news post's page.
            - **Confirm there's an "Edit Post" button.**
    - As User1:
        - Open the news post's page.
            - **Confirm there's no "Edit Post" button.**
