## [Read Post](documentation/testing/test-cases/Post/read/smoke-test.md)

Cases covering reading posts and post visibility permissions.

Posts made to a group are covered separately in
[Read GroupPost](documentation/testing/test-cases/GroupPost/read/).

### Smoke Test

#### Pre-requisites

- [ ] User1 has been created and has made a PUBLIC and a PRIVATE feed post.
- [ ] User2 has been created and is friends with User1.
- [ ] User3 has been created and is **not** friends with User1.

#### Cases

- [ ] A user **can** see a public post. (covered: e2e, integration)
- [ ] A friend of a user **can** see that user's private post. (covered: e2e, integration)
- [ ] A stranger **cannot** see a user's private post. (covered: e2e, integration)
