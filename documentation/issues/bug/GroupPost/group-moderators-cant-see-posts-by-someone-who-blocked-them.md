---
status: backlog
severity: medium
labels: GroupPost,GroupModeration,UserRelationship,bug
gh-issue: 257
code:
  - web-application/server/controllers/PostController.js
---

## Group Moderators Can't See Posts by Someone Who Blocked Them

A group's feed leaves out the posts of anyone who has a block with the person
reading it, its admins and moderators included. So a member can block the
moderators, and they won't see that member's posts in the group unless someone
flags one.

`createQuery()` adds `posts.user_id != ALL(<blocked>)` to group posts for
everyone but site moderators. The permissions already allow it:
`canViewGroupPost()` says yes to anyone who can moderate the group, so the
post's own link works.

To see it, block a group's admin, post in the group, and open the group as the
admin.

Possible fix: when the query is for one group, and the user can moderate it,
leave the block out. In the home feed it's probably right to keep it. Whether
they should see that member's comments as well is [a question of its
own](../../question/PostComment/should-group-moderators-see-comments-from-users-who-block-them.md).
