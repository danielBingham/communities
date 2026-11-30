## [Query News](documentation/testing/test-cases/News/query/full-regression.md)

Cases covering News: the posts site admins publish on the public News page at
`/about/news`.

### [Smoke Test](documentation/testing/test-cases/News/query/smoke-test.md)

### Full Regression

#### Pre-requisites

- [ ] At least six news posts have been published.
- [ ] User1 has been created.

#### Cases

- [ ] As anyone, the news list returns five posts at a time, newest first. (covered: integration)
    - As an unauthenticated visitor, then as User1:
        - Request the news list.
            - **Confirm the five newest posts are returned, newest first, and the same for both.**

- [ ] As anyone, I can ask for a page of the news list. (covered: integration)
    - As User1:
        - Request the second page.
            - **Confirm the next posts are returned.**
        - Request a page that isn't a positive number.
            - **Confirm the first page is returned.**
        - Request a page past the last one.
            - **Confirm an empty page is returned.**

### [Permissions](documentation/testing/test-cases/News/query/permissions.md)
