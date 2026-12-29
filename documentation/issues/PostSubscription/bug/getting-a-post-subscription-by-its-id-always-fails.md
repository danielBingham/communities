---
status: backlog
severity: low
labels: PostSubscription,bug
code:
  - packages/backend/daos/PostSubscriptionDAO.js
  - packages/backend/services/permission/PostSubscriptionPermissions.js
---

## Getting a Post Subscription by Its ID Always Fails

`PostSubscriptionDAO.getPostSubscriptionById()` calls
`selectPostSubscrpitions()`, a misspelling of `selectPostSubscriptions()`, so
it always throws a `TypeError`.

Nothing reaches it today. Its only caller is
`PostSubscriptionPermissions.ensureContext()`, when it's given a
`postSubscriptionId` without the subscription itself, and nothing gives it one.
The first permission check that does will fail.

Possible fixes:

- Correct the name, with a unit test of the method.
- Remove the method, and the branch of `ensureContext()` that calls it, until
  something needs them.
