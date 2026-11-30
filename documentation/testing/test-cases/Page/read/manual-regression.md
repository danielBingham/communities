## [Read Page: Public Pages](documentation/testing/test-cases/Page/read/manual-regression.md)

Cases covering the pages anyone can open without an account (the welcome page
and the about pages), the metadata the server puts in each page for link
previews, and addresses that aren't pages.

News posts themselves are covered in [Read News](documentation/testing/test-cases/News/read/).

### [Smoke Test](documentation/testing/test-cases/Page/read/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] User1 has been created.

#### Cases

- [ ] As a visitor without an account, a page that needs an account shows the welcome page.
    - As an unauthenticated visitor:
        - Go to `/friends`.
            - **Confirm the welcome page shows, with the login form.**

- [ ] As a user, an address that isn't a page shows the not-found page.
    - As User1:
        - Go to `/no-such-page-anywhere`.
            - **Confirm the app shows "404 Error: Not Found".**

- [ ] As a user, I can open the about pages while logged in.
    - As User1:
        - Go to `/about` and open each page from the About menu.
            - **Confirm each page shows.**
