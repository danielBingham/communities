---
status: backlog
labels: PostComment,UserRelationship,bug
code:
  - web-application/server/controllers/PostCommentController.js
  - packages/backend/services/permission/PostCommentPermissions.js
  - web-application/server/controllers/admin/SiteModerationController.js
---

## The Comment Endpoints Hide Blocked Users' Comments From Site Moderators

Blocks aren't meant to hide anything from site moderators, "since they need to
moderate the site" (`UserController`). `getPost()` ignores theirs, so a post
they open has every comment. The comment endpoints don't: for a comment by
someone a site moderator has a block with, `getPostComments()` leaves it out,
and `getPostComment()` answers with a 404. That includes comments by anyone
who has blocked them, which the API allows (see
`documentation/issues/UserRelationship/bug/site-moderators-can-be-blocked-through-the-api.md`).

It affects more than reading comments. `getPostComment()` asks
`canViewPostComment()`, and so does `getSiteModeration()`, so a site moderator
who opens the moderation of such a comment gets a 404 too. They can still
approve or reject it.

Possible fix: have `canViewPostComment()` check whether the user can moderate
the site first, as `canViewPost()` does, and skip the block query in
`getPostComments()` for them, as `PostController.getRelations()` does.

Once it's fixed, take the `todo` off the tests that refer to this issue, in the
`blocks.spec.js` of `getPostComments` and `getPostComment` in
`web-application/test/integration/suites/PostCommentController/`, and the note off
the case in `documentation/testing/test-cases/PostComment/read/permissions.md`.
