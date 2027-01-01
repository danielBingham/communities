---
status: backlog
priority: unprioritized
labels: PostComment,question
gh-issue: 411
code:
  - web-application/client/components/posts/Post/PostComments/PostComments.js
  - database/initialization-scripts/schema.sql
---

## Should Comments Have Threads?

Comments are a flat list, and it's hard to follow more than one conversation.
Should replies be threaded, and if so how deep?

"Reply" was added in October 2026 (#585). It starts a comment with a mention
of whoever's being replied to, in the same flat list. That answers part of
this. Look at how people use it before deciding on threads. They'd need a
parent for each comment, and a limit on how deep they go on a phone.
