---
status: backlog
severity: medium
labels: SiteModeration,Post,PostComment,bug
gh-issue: 524
code:
  - web-application/client/components/posts/Post/PostModeration/PostModeration.js
  - web-application/client/components/posts/PostComment/PostCommentModeration/PostCommentModeration.js
  - web-application/client/components/admin/moderation/ModerateForSite/ModerateForSite.js
---

## Site Moderators Can't Moderate From a Post

A flagged post or comment should have a flag on it, which site moderators can
press to moderate it there. It never shows. Everyone else should see that it's
been flagged, and doesn't either.

`ModerateForSite` takes a `siteModerationId`, but `PostModeration` and
`PostCommentModeration` give it a `postId` and `postCommentId`, as it took
before profiles and groups could be flagged (#408). Without the ID it has
nothing to load, and shows nothing.

GitHub's issue says the modal opens empty. That's no longer what happens,
since nothing opens it. The queue in the admin dashboard works, so moderation
isn't blocked.

Possible fix: pass `post.siteModerationId` and `comment.siteModerationId`. It
needs an end-to-end test: flag a post, and moderate it from the post as a site
moderator. Decide at the same time whether everyone should see that something
has been flagged (see [Hide Flagged Posts Until They're
Reviewed](../../feature/SiteModeration/hide-flagged-content-until-its-reviewed.md)).
