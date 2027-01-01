---
status: backlog
severity: low
labels: GroupSubscription,bug
code:
  - packages/backend/daos/GroupSubscriptionDAO.js
---

## Getting a Group Subscription by Its ID Always Fails

`GroupSubscriptionDAO.getGroupSubscriptionById()` calls
`selectGroupSubscrpitions()`, a misspelling of `selectGroupSubscriptions()`, so
it always throws a `TypeError`. Nothing calls it today.

`PostSubscriptionDAO` has the same mistake: see
`documentation/issues/bug/PostSubscription/getting-a-post-subscription-by-its-id-always-fails.md`.

Possible fixes:

- Correct the name, with a unit test of the method.
- Remove the method until something needs it.
