---
status: backlog
severity: low
labels: PostComment,bug
code:
  - web-application/server/controllers/PostCommentController.js
---

## Malformed IDs Fail With a Server Error

The comment endpoints don't validate the ids in their routes, so one that
isn't a UUID goes into a query, which PostgreSQL refuses, and the request
answers with a 500. It should be a 400, as it is for the comment reaction
endpoints.

| Request | Post ID | Comment ID |
| ------- | ------- | ---------- |
| `GET /post/:postId/comments` | 500 | |
| `POST /post/:postId/comments` | 500 | |
| `GET /post/:postId/comment/:id` | 500 | 500 |
| `PATCH /post/:postId/comment/:id` | 500 | 500 |
| `DELETE /post/:postId/comment/:id` | 400 | 500 |

Each one is logged as a server error too.

Most other endpoints do the same: see
[the issue for the rest](../../foundation/validation/bug/malformed-ids-fail-with-a-server-error.md).
Fixing them all in one place would fix these.

Possible fix: clean and validate both ids at the top of each method, as
`CommentReactionController` does with its Schema. PostComment doesn't have a
Schema yet; its validation in `packages/shared/validation` is deprecated.

Once it's fixed, take the `todo` off the tests that refer to this issue, in
the `validation.spec.js` of each action in
`web-application/test/integration/suites/PostCommentController/`.
