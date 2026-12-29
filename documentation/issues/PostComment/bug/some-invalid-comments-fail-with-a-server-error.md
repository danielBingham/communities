---
status: backlog
severity: low
labels: PostComment,bug
code:
  - web-application/server/controllers/PostCommentController.js
  - packages/backend/services/validation/PostCommentValidation.js
---

## Some Invalid Comments Fail With a Server Error

Making or editing a comment answers with a 500, rather than a 400, when:

- **The request has no body.** Express leaves `request.body` undefined, and
  `postPostComments()` reads `content` from it and `patchPostComment()` reads
  `id`, so each throws a `TypeError`.
- **The content has a null character** (`\u0000`). It passes validation, but
  PostgreSQL can't store one in a `text` column, so the insert or update
  fails.

The app doesn't send either. Other endpoints that read `request.body` or save
text may do the same: this is only what the comment tests found.

Possible fixes:

- Treat a missing body as an empty one (`request.body ?? {}`), which
  validation then refuses.
- Refuse null characters in the content. `StringValidator`, or the String type
  of the Schemas, would cover every other text field too.

Once it's fixed, take the `todo` off the tests that refer to this issue, in
`postPostComments/validation.spec.js` and `patchPostComment/validation.spec.js`
in `web-application/test/integration/suites/PostCommentController/`.
