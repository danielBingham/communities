---
status: backlog
priority: unprioritized
labels: Post,feature
gh-issue: 428
code:
  - web-application/server/controllers/PostController.js
  - web-application/client/components/posts/Post/PostDotsMenu
---

## Hide a Post From Your Feed

Let people hide a post from their own feed, when they don't want to see it but
it doesn't break any rules. Today they can only flag it, or block whoever
posted it.

It needs a table of what each user has hidden, "Hide" in the post's menu with
a way to undo it, and a condition in `createQuery()`.
