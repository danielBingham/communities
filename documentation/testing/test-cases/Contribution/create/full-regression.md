## [Create Contribution: Contribute](documentation/testing/test-cases/Contribution/create/full-regression.md)

Cases covering starting a monthly contribution through a Payment Link, and
linking it to your account when Stripe sends you back.

### [Manual Regression](documentation/testing/test-cases/Contribution/create/manual-regression.md)

### Full Regression

#### Pre-requisites

None.

The Integration suite covers linking a checkout
(`web-application/test/integration/suites/ContributionController/postContributionLinks.spec.js`):
unauthenticated users, linking to another user, a missing or malformed
Checkout Session id, and one that doesn't exist. With Stripe turned off, the
last of those skips. Linking a real checkout needs a payment, so it's in the
Smoke Test and Manual Regression sections above.

### [Permissions](documentation/testing/test-cases/Contribution/create/permissions.md)
