---
status: backlog
severity: low
labels: PostComment,GroupModeration,Notification,bug
code:
  - web-application/server/controllers/PostCommentController.js
  - packages/backend/services/notification/NotificationWorker.js
---

## Deleting a Member's Comment Doesn't Notify Them

When a group's moderator deletes a member's comment, `deletePostComment()`
queues a `Group:post:comment:deleted` notification for its author. Nothing
defines that notification, so the worker's job fails with "No notification
defined for Group:post:comment:deleted" and the author isn't told.

The comment is deleted. The app can't reach this: it only offers "delete" on
your own comments, and moderators remove other people's by rejecting them,
which does notify the author.

Possible fixes:

- Define the notification, named to match the others
  (`PostComment:delete:author`, say).
- Stop sending it, and leave removing comments to moderation. Then group
  moderators may not need permission to delete them.

Once it's fixed, take the note off its case ("As a group moderator, I can
delete a member's comment on a group post, and its author is notified.", in
`documentation/testing/test-cases/PostComment/delete/full-regression.md`), and
fill in the skipped unit test of the permission (in
`packages/backend/test/services/PermissionService/PostCommentPermissions/canDeletePostComment.spec.js`),
which is empty.
