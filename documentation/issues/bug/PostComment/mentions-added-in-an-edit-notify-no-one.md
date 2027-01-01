---
status: backlog
severity: high
labels: PostComment,Notification,bug
gh-issue: 180
code:
  - web-application/server/controllers/PostCommentController.js
  - packages/backend/services/notification/NotificationWorker.js
  - packages/backend/services/notification/entities/PostCommentNotifications.js
---

## Mentions Added in an Edit Notify No One

`patchPostComment()` doesn't send any notifications. So when someone edits a
comment to mention a user it didn't before, that user is never told. The mention shows as a link in the
comment, so its author has no reason to think it wasn't sent.

Editing a post is the same: `patchPost()` doesn't send notifications either.
There's no test case for that yet.

Possible fix: send a `PostComment:update` notification with the comment as it
was and as it is, and notify only the users mentioned now who weren't before.
Everyone else has already been notified of the comment.

Once it's fixed, take the `todo` off the end-to-end test in
`web-application/test/e2e/suites/PostComment/update.spec.js` and the
integration test in `patchPostComment/notifications.spec.js`, in
`web-application/test/integration/suites/PostCommentController/`. Take the note off
the case in `documentation/testing/test-cases/PostComment/update/full-regression.md`.
