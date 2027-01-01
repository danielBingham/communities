---
status: backlog
priority: unprioritized
labels: GroupModeration,feature
code:
  - web-application/client/components/groups/moderation/ModerateForGroup/ModerateForGroup.js
---

## Moderators Can't Reverse a Decision in the App

Once a group's moderators approve or reject a post or comment, the app stops
offering them "Moderate for Group", so a post rejected by mistake can't be put
back. The API takes the change: `PATCH /group/:groupId/moderation/:id` can
approve a rejected post.

`ModerateForGroup` renders nothing once the moderation is `approved` or
`rejected`.

Possible fix: keep showing the status to moderators, with the dialog to change
it.

Once it's added, take the note off its case ("As a group moderator, I can
reverse a moderation decision.", in
`documentation/testing/test-cases/GroupModeration/update/full-regression.md`),
and cover it with an end-to-end test.
