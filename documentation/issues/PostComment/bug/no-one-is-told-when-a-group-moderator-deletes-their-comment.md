---
status: backlog
severity: low
labels: PostComment,GroupModeration,Notification,bug
code:
  - web-application/server/controllers/PostCommentController.js
  - packages/backend/services/notification/NotificationWorker.js
---

## No One Is Told When a Group Moderator Deletes Their Comment

When a group's moderator deletes someone else's comment,
`deletePostComment()` sends a `Group:post:comment:deleted` notification for
its author. There's no such notification: the type isn't in
`NotificationWorker`, so the job fails in the worker with "No notification
defined for Group:post:comment:deleted", and the author is never told.

Nobody using the app sees it, since it only offers "Delete" on your own
comments. It takes a request to the API.

Possible fixes:

- Define the notification: `PostComment:delete`, with a `:author` definition,
  handled in `PostCommentNotifications`.
- If moderators should always remove a comment by moderating it, which does
  notify its author, stop letting them delete it, and drop the notification.

Once it's fixed, take the `todo` off the integration test in
`deletePostComment/notifications.spec.js`, in
`web-application/test/integration/suites/PostCommentController/`, and the note off
the case in
`documentation/testing/test-cases/PostComment/delete/full-regression.md`. Fill in
or remove the skipped unit test of the permission too: it's empty (in
`packages/backend/test/services/PermissionService/PostCommentPermissions/canDeletePostComment.spec.js`).
