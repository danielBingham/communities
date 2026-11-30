## [Delete News](documentation/testing/test-cases/News/delete/smoke-test.md)

Cases covering News: the posts site admins publish on the public News page at
`/about/news`.

### Smoke Test

#### Pre-requisites

- [ ] A site admin has been created.
- [ ] User1 has been created.
- [ ] A site moderator has been created.
- [ ] A news post has been published.

#### Cases

- [ ] As a site admin, I can delete a news post.
    - As the site admin:
        - Open the news post, choose "Edit Post", then "Delete Post".
            - **Confirm the app asks before deleting.**
        - Confirm deleting it.
            - **Confirm the News page opens, and the post is no longer listed.**
