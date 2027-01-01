---
status: backlog
priority: unprioritized
labels: Group,GroupPost,question
gh-issue: 396
code:
  - packages/backend/services/validation/GroupValidation.js
  - web-application/client/components/groups/form/GroupEditForm.js
---

## Should a Group's Privacy Be Changeable?

A group is public, private or hidden for good. Someone asked to be able to
change it.

Making a group more private could protect people who are being harassed.
Making it less private shows everyone what members wrote when it was private.

Possible answers:

- Only let it become more private. What's been seen can't be taken back, but
  nothing new is exposed.
- Let it go both ways, but only show posts from after the change to people who
  weren't members. That's hard to explain and to get right.
- Let it go both ways, after telling every member, with time to delete their
  posts or leave.
- Leave it, and have people make a new group.

Subgroups need an answer too, since their types depend on their parent's.
