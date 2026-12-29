---
status: backlog
severity: high
labels: PostComment,Notification,bug
code:
  - web-application/server/controllers/PostCommentController.js
  - packages/backend/services/notification/NotificationWorker.js
  - packages/backend/services/notification/entities/PostCommentNotifications.js
---

## Mentions Added in a Comment Edit Send No Notification

Editing a comment to mention someone doesn't notify them.
`patchPostComment()` never sends a notification, and the notification worker
only handles `PostComment:create`. The mention shows as a link in the comment,
so its author has no reason to think it wasn't sent.

Editing a post is the same: `patchPost()` doesn't send notifications either.
There's no test case for that yet.

Possible fix: compare the mentions before and after the edit, and send a
`PostComment:update` notification to the users who are only in the new ones.
Someone who was already mentioned shouldn't be notified again, which "As a
user, I am not notified again when a comment mentioning me is edited." checks.

Once it's fixed, take the `todo` off the end-to-end test of it ("As a user, I
am notified when I am newly mentioned during a comment edit.", in
`web-application/test/e2e/suites/PostComment/update.spec.js`), and the note off
its case in
`documentation/testing/test-cases/PostComment/update/full-regression.md`.
