---
status: backlog
priority: unprioritized
labels: foundation,email,Notification,feature
gh-issue: 626
code:
  - packages/backend/services/EmailService.js
  - packages/backend/services/notification/definitions/layout.hbs
---

## Styled Emails

Our emails are plain, unstyled HTML: the ones for confirming an email,
resetting a password and inviting someone, which are written out in
`EmailService`, and the notifications, which share `layout.hbs`. Give them one
layout, with the logo, a clear button for what the email is asking, and a link
to the notification settings.

It was planned for 1.0.
