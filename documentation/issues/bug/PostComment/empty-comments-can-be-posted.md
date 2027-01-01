---
status: backlog
severity: medium
labels: PostComment,bug
code:
  - packages/backend/services/validation/PostCommentValidation.js
  - packages/shared/validation/entities/PostComment.js
  - web-application/client/components/posts/PostCommentForm/PostCommentForm.js
---

## Empty Comments Can Be Posted

A comment can be posted with no text, or only spaces, and an existing one can
be edited to be empty. Validation only refuses content that's missing or
`null`, and the form doesn't check either. The post then has a blank comment
on it, and its author and subscribers are notified of it.

Possible fix: refuse content that's empty once it's trimmed, on the server,
and disable the form's "Comment" and "Save Edit" buttons until there's
something to post.

Once it's fixed, take the `todo` off the integration tests in
`postPostComments/validation.spec.js` and `patchPostComment/validation.spec.js`,
in `web-application/test/integration/suites/PostCommentController/`, and the note off
the case in
`documentation/testing/test-cases/PostComment/create/full-regression.md`. The
form needs an end-to-end test.
