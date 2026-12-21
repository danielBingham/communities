## [Update News](documentation/testing/test-cases/News/update/manual-regression.md)

Cases covering News: the posts site admins publish on the public News page at
`/about/news`.

### [Smoke Test](documentation/testing/test-cases/News/update/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] A site admin has been created.
- [ ] User1 has been created.
- [ ] A site moderator has been created.
- [ ] A news post has been published by a different site admin.

#### Cases

- [ ] As a site admin, editing a post keeps its URL and author.
    - As the site admin:
        - Edit the post, changing its title and date, and save.
            - **Confirm the post's URL hasn't changed.**
            - **Confirm the post still names its original author.**

- [ ] As a site admin, I can change a post's author, to give its byline a Team page photo.
    - As the site admin:
        - Edit a post whose author isn't on the Team page.
            - **Confirm its author is chosen, after the people on the Team page, saying the byline won't have a photo.**
        - Choose one of the people on the Team page, and save.
            - **Confirm the post's byline shows that person's name and photo.**

- [ ] As a site admin, cancelling an edit takes me back to the post.
    - As the site admin:
        - Edit the post without changing anything, and choose "Cancel".
            - **Confirm the post's page opens, unchanged.**
