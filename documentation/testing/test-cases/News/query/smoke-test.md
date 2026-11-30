## [Query News](documentation/testing/test-cases/News/query/smoke-test.md)

Cases covering News: the posts site admins publish on the public News page at
`/about/news`.

### Smoke Test

#### Pre-requisites

- [ ] At least six news posts have been published.

#### Cases

- [ ] As a visitor without an account, I can read the News page.
    - As an unauthenticated visitor:
        - Open `/about/news`.
            - **Confirm the five most recent posts are listed, newest first.**
            - **Confirm there are controls to page to older posts.**
