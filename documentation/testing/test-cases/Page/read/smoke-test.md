## [Read Page: Public Pages](documentation/testing/test-cases/Page/read/smoke-test.md)

Cases covering the pages anyone can open without an account (the welcome page
and the about pages), the metadata the server puts in each page for link
previews, and addresses that aren't pages.

News posts themselves are covered in [Read News](documentation/testing/test-cases/News/read/).

### Smoke Test

#### Pre-requisites

None.

#### Cases

- [ ] As a visitor without an account, I can open the welcome page and the about pages.
    - As an unauthenticated visitor:
        - Go to the site's root.
            - **Confirm the welcome page shows, opening with "A social network you can trust".**
        - Go to `/about`.
            - **Confirm the About page shows.**
        - Open each page from the About menu: News, FAQ, Team, Terms, Privacy,
          Operating Agreement and Contact.
            - **Confirm each page shows without asking you to log in.**
            - **Confirm the About menu shows above each page, with that page highlighted.**
