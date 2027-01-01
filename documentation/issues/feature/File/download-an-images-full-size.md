---
status: backlog
priority: unprioritized
labels: File,Post,mobile,feature
gh-issue: 558
code:
  - web-application/client/components/posts/Post/PostGallery
  - web-application/client/components/files/File
---

## Download an Image at Its Full Size

Add a "Download" button for the images in a post. On a computer people can
save one from the browser's menu, but the apps have no such menu. Either way,
what's shown is a smaller copy, and the button should save the full size.

In the apps this may need a Capacitor plugin to save to the photo library, and
so a store release.
