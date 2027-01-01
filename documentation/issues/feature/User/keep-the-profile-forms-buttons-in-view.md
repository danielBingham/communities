---
status: backlog
priority: unprioritized
labels: User,mobile,feature
gh-issue: 276
code:
  - web-application/client/pages/users/views/UserProfileEditForm.js
  - web-application/client/components/files/DraftProfileImage.js
---

## Keep the Profile Form's Buttons in View

On a phone, adding a picture to a profile opens it for cropping at the top of
the form and pushes "Cancel" and "Submit" down. They were still on screen at
390 by 844 with a landscape picture, a hundred pixels from the bottom. With a
taller picture or a smaller phone they're below it, and it isn't clear that
the form still has to be submitted.

Possible fixes: keep the buttons at the bottom of the screen on a phone, or
crop in a dialog with its own "Done".
