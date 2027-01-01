---
status: backlog
severity: medium
labels: File,bug
code:
  - web-application/client/components/files/DraftFile/DraftFile.js
  - web-application/client/lib/hooks/Job/useJob.js
---

## An Image That Fails Quickly Can Look Stuck

Attach a corrupted image to a post, and now and then the form never says
"Image failed to process." The image goes on showing as processing, though the
worker has finished with it, until it's removed. The end-to-end test "As a
user, corrupted images are rejected" fails this way some of the time.

We haven't confirmed the cause, but it's probably this: `DraftFile` reads the
job once, with `useJob`, and subscribes to its updates at the same moment. If
the job's last update comes after it's read and before the subscription starts,
nothing shows it, and there isn't another. It's most likely with a job that
finishes very quickly, as a corrupted image's does. If that's right, a small
image that's processed quickly could get stuck the same way, and so could
`DraftProfileImage`.

Possible fix: read the job again once the subscription has started.
