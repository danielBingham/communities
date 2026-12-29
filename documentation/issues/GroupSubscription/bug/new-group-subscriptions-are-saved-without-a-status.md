---
status: backlog
severity: high
labels: GroupSubscription,bug
code:
  - packages/backend/daos/GroupSubscriptionDAO.js
  - packages/backend/daos/DAO.js
---

## New Group Subscriptions Are Saved Without a Status

A member's notification setting for a group should start at `mentions`, the
default of `group_subscriptions.status`. But the subscription is inserted
without a status when someone creates a group, joins one, or accepts an
invitation to one, and `DAO.insert()` inserts an explicit `NULL` for a field it
isn't given, so the database's default never applies.

Notifications treat `NULL` as they do `mentions`, and the bell on the group's
page shows the right icon, but its accessible name is "Group subscription:
null", which is what a screen reader says.

Possible fix: give `status` an `insertDefault` of `mentions` in the DAO's
schema, and set it on the rows that are already `NULL` in a migration.

Once it's fixed, take the `todo` off the three end-to-end tests that check the
setting a new member starts with (in
`web-application/test/e2e/suites/GroupSubscription/read.spec.js` and
`update.spec.js`), and the notes off their cases (in
`documentation/testing/test-cases/GroupSubscription/read/full-regression.md`
and `update/full-regression.md`).
