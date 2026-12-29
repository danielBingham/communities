---
status: backlog
severity: low
labels: GroupSubscription,bug
code:
  - web-application/server/controllers/GroupSubscriptionController.js
  - packages/backend/daos/GroupSubscriptionDAO.js
---

## Some Group Subscription Changes Fail With a Server Error

`patchGroupSubscription()` answers with a 500 in two cases it means to handle.
The bell on a group's page can't reach either: it's only shown to a member who
has a subscription.

- A member with no subscription on record should have one created, but it calls
  `insertGroupSubscription()`, which the DAO doesn't have. It has
  `insertGroupSubscriptions()`.
- A malformed group ID should be a 400, but it builds the message from
  `validationErrors` before that's defined, rather than from
  `groupIdValidationErrors`.

Possible fix: call the method the DAO has, and use `groupIdValidationErrors`.

Once it's fixed, take the note off the case of the first ("As a member with no
notification setting on record, changing it creates one.", in
`documentation/testing/test-cases/GroupSubscription/update/full-regression.md`).
Both need integration tests.
