---
status: backlog
priority: unprioritized
labels: foundation,mobile,question
gh-issue: 465
code:
  - web-application/client/lib/hooks/useNotifications.js
  - web-application/client/components/notifications/NotificationMenu/NotificationMenu.js
  - web-application/client/lib/localStorage
---

## Does Apple's Lockdown Mode Break Anything Else?

Lockdown Mode on Apple's devices takes some browser features away. Someone
using it was shown the error page, because the `Notification` API was missing.
Both places that use that API check for it now, and so does everything that
uses local storage.

What's left is to find out whether anything else we use is missing. It needs
someone to turn Lockdown Mode on, on a Mac and an iPhone, and go through the
Smoke Test in Safari and in the app.
