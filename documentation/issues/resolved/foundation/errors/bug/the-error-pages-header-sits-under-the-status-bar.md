---
status: resolved
severity: medium
labels: foundation,errors,mobile,bug
code:
  - web-application/client/errors/ErrorBoundary.css
---

## The Error Page's Header Sits Under the Status Bar

In the apps, the error page's header has 10px above its logo, where the rest of
the app's header has 60px on iOS and 50px on Android. So the phone's status bar
covers the logo.

`ErrorBoundary.css` means to add the space, but its selectors are missing a
space of their own: `.iosheader.error-boundary` and
`.androidheader.error-boundary` match nothing.

Possible fix: make them `.ios header.error-boundary` and
`.android header.error-boundary`. The header will then be taller than the 65px
`main#error-boundary` leaves for it, so that needs more room in the apps too.

## Resolution

Fixed under communities#688, in `fix-688-blank-error-page`.

The selectors have their spaces, so the header has 60px above its logo on iOS
and 50px on Android, like the app's header. `main#error-boundary` starts 50px
lower on iOS and 40px lower on Android, as much as the header grew, so the gap
between them is the same as on the web.
