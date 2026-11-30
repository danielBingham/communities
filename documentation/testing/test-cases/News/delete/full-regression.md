## [Delete News](documentation/testing/test-cases/News/delete/full-regression.md)

Cases covering News: the posts site admins publish on the public News page at
`/about/news`.

### [Smoke Test](documentation/testing/test-cases/News/delete/smoke-test.md)

### Full Regression

#### Pre-requisites

- [ ] A site admin has been created.
- [ ] User1 has been created.
- [ ] A site moderator has been created.
- [ ] Two news posts have been published.

#### Cases

- [ ] As a site admin, deleting a post returns it, and leaves the others alone. (covered: integration)
    - As the site admin:
        - Delete one news post.
            - **Confirm the deleted post is returned.**
            - **Confirm the other post is still there.**

- [ ] As a site admin, deleting a post that doesn't exist is not found. (covered: integration)
    - As the site admin:
        - Delete the same post again.
            - **Confirm a not found result.**
        - Delete a news URL named after a property every object has (such as `constructor`).
            - **Confirm a not found result.**

### [Permissions](documentation/testing/test-cases/News/delete/permissions.md)
