## [Update Contribution: Change Amount](documentation/testing/test-cases/Contribution/update/full-regression.md)

Cases covering changing a monthly contribution's amount through Stripe's
customer portal.

### [Manual Regression](documentation/testing/test-cases/Contribution/update/manual-regression.md)

### Full Regression

#### Pre-requisites

None.

The Integration suite covers starting a portal session
(`web-application/test/integration/suites/ContributionController/postContributionPortalSessions.spec.js`):
unauthenticated users, another user's contribution, ids that aren't
subscription ids, and subscriptions that don't exist. With Stripe turned
off, the last of those skips. All of the user interface cases are defined in
the Smoke Test and Manual Regression sections above.

### [Permissions](documentation/testing/test-cases/Contribution/update/permissions.md)
