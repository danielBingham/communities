---
status: backlog
severity: high
labels: Post,PostComment,GroupPost,User,bug
gh-issue: 554
code:
  - web-application/server/controllers/UserController.js
  - packages/backend/services/notification/entities/PostNotifications.js
---

## Mention Suggestions Include Yourself

Typing "@" can suggest the person who's typing. `GET /users?mention=` adds
everyone in the group, or everyone who has commented on the post and its
author, and never takes out the current user. It happens:

- in a post or comment in any group they're a member of,
- in a comment on their own post, or on one they've already commented on.

Someone who mentions themselves in a post is also notified of it. Comments
skip the author; posts don't.

Possible fix: leave `currentUser.id` out in `parseQuery()`'s mention branch,
and skip the post's author in `PostNotifications.create()`'s mentions.
