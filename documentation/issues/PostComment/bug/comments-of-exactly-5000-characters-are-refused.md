---
status: backlog
severity: medium
labels: PostComment,bug
code:
  - packages/shared/validation/entities/PostComment.js
  - web-application/client/components/posts/PostCommentForm/PostCommentForm.js
---

## Comments of Exactly 5,000 Characters Are Refused

The comment form takes up to 5,000 characters, and says comments are limited
to 5,000. The server only takes fewer than 5,000: `validateContent()` calls
`mustBeShorterThan(5000)`. So a comment of exactly 5,000 fails to post, or an
edit to save, after the form has let it through.

The form ignores anything typed past the limit, so someone who types until it
stops them has exactly 5,000. The draft isn't lost: it posts once they remove
a character.

Possible fix: `mustBeShorterThan(5001)`, as posts do with 10,001, or the same rule in a Schema.

Once it's fixed, take the `todo` off the end-to-end test in
`web-application/test/e2e/suites/PostComment/create.spec.js`, and off the
integration tests in `postPostComments/validation.spec.js` and
`patchPostComment/validation.spec.js`, in
`web-application/test/integration/suites/PostCommentController/`. Take the note off
the case in `documentation/testing/test-cases/PostComment/create/full-regression.md`.
