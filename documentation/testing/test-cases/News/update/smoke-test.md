## [Update News](documentation/testing/test-cases/News/update/smoke-test.md)

Cases covering News: the posts site admins publish on the public News page at
`/about/news`.

### Smoke Test

#### Pre-requisites

- [ ] A site admin has been created.
- [ ] User1 has been created.
- [ ] A site moderator has been created.
- [ ] A news post has been published.

#### Cases

- [ ] As a site admin, I can edit a news post.
    - As the site admin:
        - Open the news post and choose "Edit Post".
        - Change its body and save.
            - **Confirm the post's page opens showing the new body.**
