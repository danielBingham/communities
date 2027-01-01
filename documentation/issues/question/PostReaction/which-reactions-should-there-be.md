---
status: backlog
priority: unprioritized
labels: PostReaction,CommentReaction,question
gh-issue: 405
code:
  - packages/shared/schema
  - web-application/client/components/posts/Post/PostReactions/PostReactions.js
  - database/initialization-scripts/schema.sql
---

## Which Reactions Should There Be?

People want to say more than "Like" and "Dislike". Which reactions should
there be?

To decide: a small fixed set or any emoji, whether "Dislike" stays, and
whether comments, which only have "Like", get the same ones. Each reaction
counts as activity, so it moves the post up the "active" and "recent" feeds,
"Dislike" included. Decide whether that's right for each one.
