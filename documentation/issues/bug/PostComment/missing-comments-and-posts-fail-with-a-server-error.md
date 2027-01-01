---
status: backlog
severity: medium
labels: PostComment,bug
code:
  - web-application/server/controllers/PostCommentController.js
  - packages/backend/services/permission/PostCommentPermissions.js
  - packages/backend/services/permission/PostPermissions.js
---

## Missing Comments and Posts Fail With a Server Error

Three requests that should answer with a 404 answer with a 500:

- `getPostComment()` for a comment that doesn't exist. It asks whether the
  user may view the comment before it loads it, and
  `PostCommentPermissions.ensureContext()` throws a `missing-context`
  `ServiceError` when it can't find it. The controller's own 404, further
  down, is never reached.
- `getPostComment()` for a comment that's on another post. The same
  `ensureContext()` throws `context-mismatch`.
- `patchPostComment()` for a post that doesn't exist. It asks
  `canViewPost()` with just the `postId`, and
  `PostPermissions.ensureContext()` throws `missing-context`.

Possible fix: load the comment, or the post, in the controller and check for
`null` and for the wrong post before asking about permissions, as
`deletePostComment()` does.

Once it's fixed, take the `todo` off the tests that refer to this issue, in
`getPostComment/validation.spec.js` and `patchPostComment/validation.spec.js`
in `web-application/test/integration/suites/PostCommentController/`.
