## [Create News](documentation/testing/test-cases/News/create/permissions.md)

Cases covering News: the posts site admins publish on the public News page at
`/about/news`.

### Permissions

#### Pre-requisites

- [ ] A site admin has been created.
- [ ] User1 has been created.
- [ ] A site moderator has been created.

#### News posts

- [ ] An unauthenticated visitor **cannot** create a news post. (covered: integration)
- [ ] A user **cannot** create a news post. (covered: integration)
- [ ] A site moderator **cannot** create a news post. (covered: integration)
- [ ] A site admin **can** create a news post. (covered: integration)
