---
status: backlog
priority: unprioritized
labels: Post,PostComment,PostSubscription,Notification,question
gh-issue: 182
code:
  - packages/backend/services/notification/entities/PostNotifications.js
  - packages/backend/services/notification/entities/PostCommentNotifications.js
---

## Should Mentioning Someone Subscribe Them to the Post?

Someone who's mentioned in a post or a comment gets one notification, for the
mention. They aren't subscribed to the post, so they don't hear about what
follows unless they comment or subscribe.

Possible answers:

- Subscribe them. A mention usually starts a conversation with them in it. But
  anyone could then sign someone up for a busy post's notifications.
- Leave it, and offer "Subscribe" in the notification.
