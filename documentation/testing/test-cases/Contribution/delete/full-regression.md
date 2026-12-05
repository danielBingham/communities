## [Delete Contribution: Cancel](documentation/testing/test-cases/Contribution/delete/full-regression.md)

Cases covering cancelling a monthly contribution.

### [Manual Regression](documentation/testing/test-cases/Contribution/delete/manual-regression.md)

### Full Regression

#### Pre-requisites

None.

The Integration suite covers cancelling
(`web-application/test/integration/suites/ContributionController/deleteContribution.spec.js`):
unauthenticated users, another user's contribution, ids that aren't
subscription ids, and subscriptions that don't exist. With Stripe turned
off, the last of those skips. All of the user interface cases are defined in
the Smoke Test and Manual Regression sections above.

### [Permissions](documentation/testing/test-cases/Contribution/delete/permissions.md)
