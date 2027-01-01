---
status: backlog
priority: unprioritized
labels: LinkPreview,Post,feature
gh-issue: 274
code:
  - web-application/server/controllers/LinkPreviewController.js
  - packages/backend/services/LinkPreviewService.js
  - web-application/client/components/links/view/LinkPreview.js
---

## Refresh a Link Preview

A link's preview is fetched once, the first time anyone posts it, and kept for
every post after that. If the page changes, or the first try got the wrong
thing, there's no way to fetch it again.

Add a "Refresh" button, or fetch a preview again once it's old, as the TODO in
`postLinkPreviews()` suggests. A preview is shared, so a refresh changes it on
everyone's posts.
