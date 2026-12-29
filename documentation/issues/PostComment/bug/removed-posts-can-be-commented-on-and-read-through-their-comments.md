---
status: backlog
labels: PostComment,Post,bug
code:
  - web-application/server/controllers/PostCommentController.js
  - packages/backend/services/permission/PostPermissions.js
  - web-application/server/controllers/PostController.js
---

## Removed Posts Can Be Commented on, and Read Through Their Comments

Once site moderators remove a post, `getPost()` refuses it with a 403: "That
post has been removed by site moderators." That check is only in `getPost()`.
The comment endpoints ask `canViewPost()`, which doesn't look at moderation.
So anyone who could see the post before it was removed can still:

- comment on it, which notifies its author and subscribers,
- read its comments, and
- read the post itself, text and all, since both come back with the post as a
  relation.

Possible fixes:

- Have `canViewPost()` refuse a post site moderators rejected to everyone but
  them (and its author, if they should still see it). That covers its
  comments, reactions and subscriptions at once. It's the same place
  `documentation/issues/GroupPost/bug/pending-posts-can-be-read-by-their-link.md`
  suggests checking for pending posts.
- Make `getPost()`'s check in each method of `PostCommentController`.

See also
`documentation/issues/Post/bug/the-server-still-sends-the-text-of-removed-posts-and-comments.md`,
for posts a group's moderators removed.

Once it's fixed, take the `todo` off the tests that refer to this issue, in
the `moderation.spec.js` of `getPostComments`, `getPostComment` and
`postPostComments` in
`web-application/test/integration/suites/PostCommentController/`, and the note off
the case in `documentation/testing/test-cases/PostComment/create/permissions.md`.
The tests expect the same 403 as `getPost()`.
