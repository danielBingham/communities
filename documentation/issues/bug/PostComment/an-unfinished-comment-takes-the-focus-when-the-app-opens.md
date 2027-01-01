---
status: backlog
severity: high
labels: PostComment,bug
gh-issue: 566
code:
  - web-application/client/components/posts/PostCommentForm/PostCommentForm.js
  - web-application/client/components/posts/TextAreaWithMentions/TextAreaWithMentions.js
---

## An Unfinished Comment Takes the Focus When the App Opens

Once someone has started a comment, its form is open, with the cursor in it,
every time a feed with that post loads. On a phone that brings up the
keyboard. It stays until they post the comment or press "Cancel", and it
doesn't take any typing: tapping "Start a comment..." by accident is enough.

`startComment()` saves an empty draft as soon as the form opens. When the post
next loads, any draft opens the form again, and the text area takes the focus
as it appears.

To see it, press "Start a comment..." on a post in the home feed, type
nothing, and reload.

Possible fix: only save a draft once it has some text, and only move the focus
to the form when the user opened it, not when a draft did.
