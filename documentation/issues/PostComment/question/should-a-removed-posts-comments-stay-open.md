---
status: backlog
severity: medium
labels: PostComment,Post,SiteModeration,question
code:
  - web-application/server/controllers/PostCommentController.js
  - packages/backend/services/permission/PostPermissions.js
  - web-application/server/controllers/PostController.js
---

## Should a Removed Post's Comments Stay Open?

Once site moderators remove a post, `getPost()` refuses it with a 403: "That
post has been removed by site moderators." That check is only in `getPost()`.
The comment endpoints ask `canViewPost()`, which doesn't look at moderation.
So anyone who could see the post before it was removed can still:

- comment on it, which notifies its author and subscribers,
- read its comments, and
- read the post itself, text and all, since both come back with the post as a
  relation.

In the app, that takes a page that was open before the post was removed.

Moderated posts were left readable on purpose, and we're reconsidering it with
the rest of moderation:
[Should Removed Posts and Comments Stay Readable?](../../Post/question/should-removed-posts-and-comments-stay-readable.md)
has the background. Whether people can still comment on one is a question of
its own.

Possible answers:

- Leave them readable, but refuse new comments.
- Have `canViewPost()` refuse a post site moderators rejected to everyone but
  them (and its author, if they should still see it). That covers its
  comments, reactions and subscriptions at once. It's the same place
  [the question about pending posts](../../GroupPost/question/should-a-pending-post-be-readable-by-its-link.md)
  suggests checking for those.
- Make `getPost()`'s check in each method of `PostCommentController`.

Whichever it is, change the tests that refer to this question to match, or
take the `todo` off them, in the `moderation.spec.js` of `getPostComments`,
`getPostComment` and `postPostComments` in
`web-application/test/integration/suites/PostCommentController/`, and the note
off the case in
`documentation/testing/test-cases/PostComment/create/permissions.md`. The tests
expect the same 403 as `getPost()`.
