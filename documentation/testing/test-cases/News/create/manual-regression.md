## [Create News](documentation/testing/test-cases/News/create/manual-regression.md)

Cases covering News: the posts site admins publish on the public News page at
`/about/news`.

### [Smoke Test](documentation/testing/test-cases/News/create/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] A site admin has been created.
- [ ] User1 has been created.
- [ ] A site moderator has been created.

#### Cases

- [ ] As a site admin, my news draft is kept until I publish it.
    - As the site admin:
        - Start a news post and fill in every field.
        - Reload the page.
            - **Confirm every field still holds what was entered.**

- [ ] As a site admin, I'm asked before throwing away a draft.
    - As the site admin:
        - Start a news post and enter a title.
        - Choose "Cancel".
            - **Confirm the app asks before discarding the draft.**
        - Confirm discarding it.
            - **Confirm the admin area opens, and starting a new post shows an empty form.**

- [ ] As a site admin, the post's URL comes from its date and title.
    - As the site admin:
        - Start a news post titled "Spring Update" dated today.
            - **Confirm the form shows the URL as `/about/news/` followed by today's date and "spring-update", joined by hyphens.**

- [ ] As a site admin, I can't publish two posts with the same URL.
    - As the site admin:
        - Publish a post titled "Duplicate Title" dated today.
        - Start another post with the same title and date, and publish it.
            - **Confirm the app shows an error and doesn't publish the second post, and the first post is unchanged.**

- [ ] As a site admin, the summary's length is counted as I type.
    - As the site admin:
        - Type a summary.
            - **Confirm the form shows how many characters are used out of the limit.**
