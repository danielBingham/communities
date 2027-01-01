---
status: backlog
priority: unprioritized
labels: Post,feature
gh-issue: 241
code:
  - web-application/client/components/posts/Post/Post.js
  - web-application/client/lib/hooks/usePostDraft.js
---

## Show That a Post Has an Unsaved Edit

When someone starts to edit a post and leaves, their changes are kept in the
browser, but nothing on the post says so. They find out when they next edit
it.

Show its author "You have unsaved changes" on the post, with a link back to
them.
