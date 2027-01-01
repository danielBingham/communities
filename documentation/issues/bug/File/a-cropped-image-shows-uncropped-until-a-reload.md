---
status: backlog
severity: low
labels: File,Group,User,bug
code:
  - web-application/client/components/files/DraftProfileImage.js
  - web-application/client/components/files/File/File.js
---

## A Cropped Image Shows Uncropped Until a Reload

Open a group that has an image, go to its Settings, crop the image it already
has, and submit. The group's page still shows the image as it was before the
crop. Reloading the page shows the new crop, which was saved.

A new image isn't affected. A profile's image, cropped again from Edit Profile,
could be, if its profile was already open.

We haven't confirmed the cause, but it's probably this: cropping changes the
file in place, so its links stay the same, and the browser shows what it has
already loaded from them.

Possible fix: change the links of a file's variants when it's cropped, for
instance by adding its `updatedDate` to them.

Once it's fixed, take the reload out of the end-to-end test "As a group admin, I
can update a group and keep its image."
