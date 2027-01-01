---
status: backlog
priority: unprioritized
labels: File,Post,accessibility,feature
gh-issue: 655
code:
  - web-application/client/components/ui/Image/Image.js
  - web-application/client/components/files/File
  - packages/shared/schema/File.js
  - database/initialization-scripts/schema.sql
---

## Alt Text for Images and Videos

Let people describe the images and videos they post, for anyone who can't see
them.

`Image` takes an `altText`, but nothing passes it one for an uploaded file,
and there's nowhere to keep it. It needs a column on `files`, a field for each
file in the post form, and the same for profile and group images. People
should be able to add it to something they've already posted.
