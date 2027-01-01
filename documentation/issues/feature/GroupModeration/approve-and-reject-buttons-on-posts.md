---
status: backlog
priority: unprioritized
labels: GroupModeration,GroupPost,feature
gh-issue: 343
code:
  - web-application/client/components/groups/moderation/ModerateForGroup/ModerateForGroup.js
  - web-application/client/pages/group/views/GroupModerationView.js
---

## Approve and Reject Buttons on Posts

A post waiting for a group's moderators only has a small "pending" label in
its corner. Moderators have to know to press it to get the form for approving
or rejecting it. That's the same in the group's Moderation page, where that's
all anyone is there to do.

Add large "Approve" and "Reject" buttons to the bottom of pending and flagged
posts, for people who can moderate them. [Moderators Can't Reverse a Decision
in the App](moderators-cant-reverse-a-decision-in-the-app.md) is about the
same controls, and could be designed with it.
