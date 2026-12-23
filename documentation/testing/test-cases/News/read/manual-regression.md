## [Read News](documentation/testing/test-cases/News/read/manual-regression.md)

Cases covering News: the posts site admins publish on the public News page at
`/about/news`.

### [Smoke Test](documentation/testing/test-cases/News/read/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] A news post has been published.
- [ ] At least six news posts have been published, at least one of them over 450 words, and one under.
- [ ] User1 has been created.
- [ ] A site admin has been created.

#### Cases

- [ ] As a site admin, I can go straight from a news post to editing it.
    - As the site admin:
        - Open the news post's page.
            - **Confirm there's an "Edit Post" button.**
    - As User1:
        - Open the news post's page.
            - **Confirm there's no "Edit Post" button.**

- [ ] As anyone, the News page shows short posts in full, and the opening of long ones.
    - As an unauthenticated visitor:
        - Go to `/about/news`.
            - **Confirm each post shows its date, title, author and how long it takes to read.**
            - **Confirm a short post shows in full.**
            - **Confirm a long post shows its opening, fading out, with a "Keep reading" button.**
        - Click "Keep reading" on a long post.
            - **Confirm the post's page shows the whole post, with the date it was posted.**
        - Click "All news".
            - **Confirm the News page shows.**

- [ ] As anyone, I can page through the news.
    - As an unauthenticated visitor:
        - Go to `/about/news`, and click "Older" at the bottom.
            - **Confirm the next five posts show, from the top of the page, and the pager says "Page 2".**
        - Click "Newer".
            - **Confirm the newest posts show again.**
        - Go to the last page.
            - **Confirm there's no "Older" link.**
        - Go to `/about/news?page=99`.
            - **Confirm the page says there's no news on it, with a link to the latest news, and no pager.**
