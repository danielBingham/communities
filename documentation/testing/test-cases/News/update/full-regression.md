## [Update News](documentation/testing/test-cases/News/update/full-regression.md)

Cases covering News: the posts site admins publish on the public News page at
`/about/news`.

### [Manual Regression](documentation/testing/test-cases/News/update/manual-regression.md)

### Full Regression

#### Pre-requisites

- [ ] A site admin has been created.
- [ ] User1 has been created.
- [ ] A site moderator has been created.
- [ ] A news post has been published.

#### Cases

- [ ] As a site admin, only what I change is changed. (covered: integration)
    - As the site admin:
        - Change one property of the post.
            - **Confirm only that property changed.**
        - Change the post's date.
            - **Confirm the date changed.**
        - Send the post's current URL with the change.
            - **Confirm the change is accepted.**

- [ ] As a site admin, a post that doesn't exist is not found. (covered: integration)
    - As the site admin:
        - Change a news URL that doesn't exist.
            - **Confirm a not found result.**

- [ ] As a site admin, my changes are validated. (covered: integration)
    - As the site admin:
        - Attempt to change the post's URL; to set an invalid date; to set a summary longer than a link preview shows; to empty a property; and to set one to null.
            - **Confirm each is refused as invalid.**

- [ ] As anyone but a site admin, I'm refused before the post is looked up. (covered: integration)
    - As User1:
        - Change a news URL that doesn't exist.
            - **Confirm the request is refused as not authorized, not as not found.**

### [Permissions](documentation/testing/test-cases/News/update/permissions.md)
