## [Query Contribution](documentation/testing/test-cases/Contribution/query/permissions.md)

Cases covering seeing your monthly contributions on the account page's
Contribution tab.

### Permissions

#### Pre-requisites

- [ ] User1 and User2 have been created, and User2 has a monthly contribution.
- [ ] A site admin has been created.

#### Contributions

- [ ] An unauthenticated visitor **cannot** see anyone's contributions. (covered: integration)
- [ ] A user **can** see their own contributions. (covered: integration)
- [ ] A user **cannot** see another user's contributions. (covered: integration)
- [ ] A site admin **cannot** see another user's contributions.
