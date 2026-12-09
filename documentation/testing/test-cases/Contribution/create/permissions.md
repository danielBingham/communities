## [Create Contribution: Contribute](documentation/testing/test-cases/Contribution/create/permissions.md)

Cases covering starting a monthly contribution through a Payment Link, and
linking it to your account when Stripe sends you back.

### Permissions

#### Pre-requisites

- [ ] User1 and User2 have been created.

#### Linking

- [ ] An unauthenticated visitor **cannot** link a checkout. (covered: integration)
- [ ] A user **can** link their own checkout.
- [ ] A user **cannot** link a checkout to another user. (covered: integration)
- [ ] A user **cannot** link another user's checkout to themselves.
