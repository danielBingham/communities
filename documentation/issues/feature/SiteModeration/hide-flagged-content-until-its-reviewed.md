---
status: backlog
priority: unprioritized
labels: SiteModeration,GroupModeration,Post,PostComment,Group,User,feature
gh-issue: 456
code:
  - web-application/server/controllers/PostController.js
  - packages/backend/daos/SiteModerationDAO.js
---

## Hide Flagged Content Until It's Reviewed

When a post, comment, group or profile is flagged, hide it from everyone but
moderators until they've reviewed it. If they approve it, show it again. Today
everyone can see it until it's rejected.

The risk is that one flag hides anything, so a few people could silence
someone they disagree with, and we don't have moderators on hand at all hours.
Hiding only after several flags, or from accounts with a history, would help.

Consider it with the rest of the moderation overhaul, and with [Should Removed
Posts and Comments Stay
Readable?](../../question/Post/should-removed-posts-and-comments-stay-readable.md)
