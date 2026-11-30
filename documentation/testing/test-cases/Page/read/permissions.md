## [Read Page: Public Pages](documentation/testing/test-cases/Page/read/permissions.md)

Cases covering the pages anyone can open without an account (the welcome page
and the about pages), the metadata the server puts in each page for link
previews, and addresses that aren't pages.

News posts themselves are covered in [Read News](documentation/testing/test-cases/News/read/).

### Permissions

#### Pre-requisites

- [ ] User1 has been created and has made a PRIVATE feed post.

#### Public pages

- [ ] An unauthenticated visitor **can** open the welcome page.
- [ ] An unauthenticated visitor **can** open the about pages.
- [ ] An unauthenticated visitor **cannot** open the feed, a profile, a post or a group page.
- [ ] A user **can** open the about pages.

#### Link previews

- [ ] A link preview **cannot** include anything from a page other than the root, the News page and a news post.
