## [Update Contribution: Change Amount](documentation/testing/test-cases/Contribution/update/permissions.md)

Cases covering changing a monthly contribution's amount through Stripe's
customer portal.

### Permissions

#### Pre-requisites

- [ ] User1 and User2 have been created, and User2 has a monthly contribution.
- [ ] A site admin has been created.

#### Contributions

- [ ] An unauthenticated visitor **cannot** change a contribution. (covered: integration)
- [ ] A user **can** change their own contribution.
- [ ] A user **cannot** change another user's contribution. (covered: integration)
- [ ] A site admin **cannot** change another user's contribution.
