---
status: backlog
severity: high
labels: Notification,GroupPost,GroupSubscription,bug
gh-issue: 505
code:
  - packages/backend/services/notification/entities/PostNotifications.js
---

## A Mention in a Group You Follow Notifies You Twice

Someone who gets a notification for every post in a group, and is mentioned in
one, is notified twice for the same post: once for the mention
(`Post:create:mention`) and once for the post
(`Post:create:type:group:subscriber`). Each can also be an email and a push
notification.

`PostNotifications.create()` sends the mentions and then goes through the
group's subscribers without leaving out the people it just mentioned.
`PostCommentNotifications` does leave them out.

GitHub's issue only says that someone got three notifications where they
should have had one. This is the one way I found for a single post or comment
to notify someone more than once, so it may not be all of it.

Possible fix: keep the IDs of the users who were sent the mention, and skip
them in the subscriber loop.
