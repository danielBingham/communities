## [Read News](documentation/testing/test-cases/News/read/smoke-test.md)

Cases covering News: the posts site admins publish on the public News page at
`/about/news`.

### Smoke Test

#### Pre-requisites

- [ ] A news post has been published.
- [ ] User1 has been created.

#### Cases

- [ ] As a visitor without an account, I can read a news post.
    - As an unauthenticated visitor:
        - Open the news post's page.
            - **Confirm the post's title, date, author and body show, with the Markdown rendered.**
