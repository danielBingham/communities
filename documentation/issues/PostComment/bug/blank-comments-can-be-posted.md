---
status: backlog
severity: medium
labels: PostComment,bug
code:
  - packages/backend/services/validation/PostCommentValidation.js
  - packages/shared/validation/entities/PostComment.js
  - web-application/client/components/posts/PostCommentForm/PostCommentForm.js
---

## Blank Comments Can Be Posted

Opening the comment form and clicking "Comment" without typing anything posts
an empty comment. So does typing only spaces. The post's author and its
subscribers are notified of it like any other.

The form's `submit()` doesn't check the content, and the server only checks
that `content` is there and isn't `null`: an empty string passes.

Possible fix: trim the content and refuse it when it's empty, in the shared
validation, and disable "Comment" and "Save Edit" while there's nothing to
post.

Once it's fixed, take the note off its case ("As a user, an empty comment isn't
posted.", in
`documentation/testing/test-cases/PostComment/create/full-regression.md`). It
needs an integration test and an end-to-end test.
