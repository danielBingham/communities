---
status: backlog
labels: PostComment,Post,SiteModeration,GroupModeration,bug
code:
  - web-application/server/controllers/PostCommentController.js
  - web-application/server/controllers/admin/SiteModerationController.js
  - web-application/server/controllers/GroupModerationController.js
---

## Approved Comments Can Be Rewritten and Not Flagged Again

When moderators approve a flagged comment, the approval stays with it for
good, and an edit doesn't change that. A comment can only have one moderation
of each kind, so flagging it again is refused with a 409. The menu shows that
the comment was approved in place of "flag".

So someone can have a harmless comment flagged and approved, then edit it to
say anything, and nobody can flag it. Only a moderator who comes across it can
do anything about it. It's the same for site moderators and a group's.

Posts have the same problem: an approved post can be edited, and flagging it
again is refused in the same way. These tests only cover comments.

Possible fixes:

- When the content of an approved comment changes, put its moderation back to
  `flagged`, so a moderator looks again. That's safest, but it makes more work
  for them.
- Let a comment that's been edited since it was approved be flagged again.

Once it's fixed, take the `todo` off the tests that refer to this issue, in
`patchPostComment/moderation.spec.js` in
`web-application/test/integration/suites/PostCommentController/`. They expect the
second; change them for the first.
