## [Create News](documentation/testing/test-cases/News/create/full-regression.md)

Cases covering News: the posts site admins publish on the public News page at
`/about/news`.

### [Manual Regression](documentation/testing/test-cases/News/create/manual-regression.md)

### Full Regression

#### Pre-requisites

- [ ] A site admin has been created.
- [ ] User1 has been created.
- [ ] A site moderator has been created.

#### Cases

- [ ] As a site admin, my post is saved and returned to me. (covered: integration)
    - As the site admin:
        - Create a news post.
            - **Confirm the post is returned as created, with the site admin as its author.**

- [ ] As a site admin, properties that aren't part of a news post are dropped. (covered: integration)
    - As the site admin:
        - Create a news post with an extra property.
            - **Confirm the post is created without it.**

- [ ] As a site admin, a URL that's already taken is refused. (covered: integration)
    - As the site admin:
        - Create a news post using an existing post's URL.
            - **Confirm a conflict result, and the existing post is unchanged.**

- [ ] As a site admin, every field of a news post is required. (covered: integration)
    - As the site admin:
        - Create a news post missing, in turn, its title, URL, date, author, summary and content; then with each empty; then with each set to something other than text.
            - **Confirm each is refused as invalid.**

- [ ] As a site admin, the date and URL must be in the right form. (covered: integration)
    - As the site admin:
        - Create a news post dated in a form other than MM/DD/YYYY, then dated a day that isn't on the calendar.
            - **Confirm each is refused as invalid.**
        - Create a news post whose URL isn't lowercase words separated by hyphens.
            - **Confirm it's refused as invalid.**

- [ ] As a site admin, a post whose content is only whitespace is refused. (covered: integration)
    - As the site admin:
        - Create a news post whose content is only spaces and new lines.
            - **Confirm it's refused as invalid.**

- [ ] As anyone but a site admin, I'm refused before the post is checked. (covered: integration)
    - As User1:
        - Create an invalid news post.
            - **Confirm the request is refused as not authorized, not as invalid.**

### [Permissions](documentation/testing/test-cases/News/create/permissions.md)
