---
status: backlog
priority: unprioritized
labels: File,Post,feature
gh-issue: 273
code:
  - packages/backend/services/files/ImageService.js
  - web-application/client/components/files/File
---

## GIFs

Let people post GIFs. `ImageService.SUPPORTED_MIMETYPES` only has JPEG and
PNG.

It was tried in October 2025, on a branch (`issue-273/gif-support`) that isn't
on GitHub any more. GIFs uploaded, but only played when they first loaded, and
getting them to play again reliably was hard. Converting them to short,
looping videos, as we already process videos with ffmpeg, would avoid that and
make them much smaller.
