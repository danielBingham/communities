---
status: backlog
severity: medium
labels: PostComment,bug
code:
  - packages/shared/validation/entities/PostComment.js
  - web-application/client/components/posts/PostCommentForm/PostCommentForm.js
---

## A Comment of Exactly 5,000 Characters Fails to Post

The comment form takes up to 5,000 characters, and says "Comments are limited
to 5000 characters..." past that. But the validation uses
`mustBeShorterThan(5000)`, so the server only accepts up to 4,999, and answers
a comment of exactly 5,000 with a 400: "Must be less than 5000 characters."

The form ignores anything typed past the limit, so someone who types until it
stops them has exactly 5,000 characters. Their comment fails to post until they
remove one. The draft isn't lost.

Possible fix: use `mustBeShorterThan(5001)`, as posts do with 10,001.

Once it's fixed, take the `todo` off the end-to-end test of it ("As a user, I
can post a comment of exactly 5,000 characters.", in
`web-application/test/e2e/suites/PostComment/create.spec.js`), and the note off
its case in
`documentation/testing/test-cases/PostComment/create/full-regression.md`.
