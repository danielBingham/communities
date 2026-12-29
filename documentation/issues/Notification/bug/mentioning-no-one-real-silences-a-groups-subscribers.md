---
status: backlog
severity: high
labels: Notification,GroupPost,GroupSubscription,bug
code:
  - packages/backend/services/notification/entities/PostNotifications.js
---

## Mentioning No One Real Silences a Group's Subscribers

When a post in a group has mentions, but none of them are users (a typo, say,
or someone who's changed their username), `create()` returns before it gets to
the group's subscribers. So members set to "Posts" aren't notified of the post.

Possible fix: skip only the mentions when there's no one to notify of them,
rather than returning.
