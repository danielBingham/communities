## [Delete Contribution: Cancel](documentation/testing/test-cases/Contribution/delete/permissions.md)

Cases covering cancelling a monthly contribution.

### Permissions

#### Pre-requisites

- [ ] User1 and User2 have been created, and User2 has a monthly contribution.
- [ ] A site admin has been created.

#### Contributions

- [ ] An unauthenticated visitor **cannot** cancel a contribution. (covered: integration)
- [ ] A user **can** cancel their own contribution.
- [ ] A user **cannot** cancel another user's contribution. (covered: integration)
- [ ] A site admin **cannot** cancel another user's contribution from the API, only by deleting the user.
