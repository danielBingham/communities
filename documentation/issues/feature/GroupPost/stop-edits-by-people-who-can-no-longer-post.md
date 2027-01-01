---
status: backlog
priority: unprioritized
labels: GroupPost,GroupMember,Post,feature
gh-issue: 327
code:
  - packages/shared/permissions/Post/index.js
  - web-application/server/controllers/PostController.js
---

## Stop Edits by People Who Can No Longer Post

Someone who can no longer post in a group should no longer be able to edit
what they posted there. Today they can, when the group changes to only let
moderators post, or when they've left an open group. Someone who's been banned
already can't.

`canUpdatePost()` only asks whether it's their post. It could ask
`canCreateGroupPost()` too, for a group's posts. They should still be able to
delete it.

GitHub's issue is one sentence, which could also be read as a complaint that
they lose it. It's labeled as a feature, and they don't lose it now, so I've
taken it as a request.
