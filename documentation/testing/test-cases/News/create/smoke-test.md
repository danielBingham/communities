## [Create News](documentation/testing/test-cases/News/create/smoke-test.md)

Cases covering News: the posts site admins publish on the public News page at
`/about/news`.

### Smoke Test

#### Pre-requisites

- [ ] A site admin has been created.
- [ ] User1 has been created.
- [ ] A site moderator has been created.

#### Cases

- [ ] As a site admin, I can publish a news post.
    - As the site admin:
        - Open the admin area and choose "New Post".
        - Enter a title, keep today's date, and write a summary and a body in Markdown.
        - Publish the post.
            - **Confirm the post's page opens at `/about/news/` followed by its URL, with the Markdown rendered.**
        - Open the News page.
            - **Confirm the new post is listed first.**

- [ ] As a user, I can't write news posts.
    - As User1:
        - Go to `/admin/news/create`.
            - **Confirm the news form doesn't open.**
