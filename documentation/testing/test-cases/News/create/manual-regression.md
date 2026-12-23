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

- [ ] As a site admin, a new post's author starts out as me, and its byline gets my Team page photo.
    - As the site admin, named on their account as one of the people on the Team page:
        - Start a news post.
            - **Confirm the Author choices are the people on the Team page, with their roles, and the admin's Team page name is chosen.**
        - Publish it.
            - **Confirm the post's byline shows the admin's name and Team page photo.**

- [ ] As a site admin who isn't on the Team page, I'm told my posts won't have a photo.
    - As a site admin whose account's name isn't one of the Team page's:
        - Start a news post.
            - **Confirm the Author choices are the people on the Team page, then the admin's own name, chosen, saying the byline won't have a photo.**

- [ ] As a site admin, I can post on behalf of someone on the Team page.
    - As the site admin:
        - Start a news post, choose another person on the Team page as its author, and publish it.
            - **Confirm the post's byline shows that person's name and photo.**

- [ ] As a site admin, the summary's length is counted as I type.
    - As the site admin:
        - Type a summary.
            - **Confirm the form shows how many characters are used out of the limit.**
