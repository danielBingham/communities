---
status: backlog
severity: medium
labels: foundation,mobile,bug
code:
  - web-application/client/lib/hooks/useVersion.js
---

## A Failed Live Update Isn't Tried Again

When the server's version changes, `useVersion` downloads the new client in the
apps, and switches to it. If the download fails, on a poor connection, say,
nothing catches the error: it isn't logged, and since the versions haven't
changed again, the effect doesn't run again. The app stays on the old client,
with a newer server, until it's restarted or there's another release.

Possible fix: catch and log errors from `updateMobile()`, and try again after a
while, or when the app next comes to the foreground.
