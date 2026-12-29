---
status: backlog
severity: low
labels: PostSubscription,bug
code:
  - web-application/server/controllers/PostSubscriptionController.js
---

## Subscribing to a Malformed Post ID Fails With a Server Error

`POST /post/:postId/subscriptions` answers with a 500 when the post ID isn't a
valid UUID. It should be a 400, as it is for `GET` and `DELETE
/post/:postId/subscription`.

`postPostSubscriptions()` does check the ID, but it builds the error's message
from `validationErrors`, which isn't defined until further down, rather than
from `postIdValidationErrors`. So it throws a `ReferenceError` in place of the
`ControllerError`.

The app can't reach it: "Subscribe" is only in the menu of a post that exists.

Possible fix: use `postIdValidationErrors`, as `getPostSubscription()` and
`deletePostSubscription()` do. It needs an integration test.

`patchGroupSubscription()` has the same mistake: see
`documentation/issues/GroupSubscription/bug/some-group-subscription-changes-fail-with-a-server-error.md`.
