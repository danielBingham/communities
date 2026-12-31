---
status: backlog
severity: low
labels: File,bug
code:
  - web-application/server/controllers/FileController.js
---

## Some Refused Uploads Stay in `tmp`

`uploadImage()` and `uploadVideo()` are given an upload that's already been
written to `web-application/tmp`, and have to remove it when they refuse it.
Three of their checks don't: when the File doesn't exist (404), when the
upload's type isn't the File's (400), and when the File is another user's
(403). What was uploaded stays on the web pod's disk until the pod is replaced.

The app never makes these requests. The integration tests make the last one, so
it leaves files in a local `tmp`.

Possible fix: remove the upload in a `finally` around the whole handler, rather
than at each place it can stop.
