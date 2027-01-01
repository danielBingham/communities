---
status: backlog
priority: unprioritized
labels: SiteModeration,GroupModeration,feature
gh-issue: 455
code:
  - packages/backend/services/notification/entities/SiteModerationNotifications.js
  - packages/backend/services/notification/entities/GroupModerationNotifications.js
---

## Discuss a Moderation Decision

Give each moderated post, comment, group and profile a thread where its author
and the moderators can talk about the decision. Today the author is notified,
with the moderator's reason if they gave one, and can't answer.

It needs a way to change the decision at the end of it: see [Moderators Can't
Reverse a Decision in the
App](../GroupModeration/moderators-cant-reverse-a-decision-in-the-app.md).
