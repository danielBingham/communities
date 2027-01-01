---
status: backlog
severity: medium
labels: User,Authentication,bug
gh-issue: 238
code:
  - web-application/client/pages/users/views/ChangeEmailForm.js
  - web-application/client/pages/authentication/EmailConfirmationPage.js
  - web-application/server/controllers/UserController.js
---

## A Mistyped New Email Locks Someone Out

Changing an email takes effect at once. The user's `email` is replaced, their
`status` becomes `unconfirmed`, and every page sends them to the confirmation
page until they follow the link sent to the new address. If they mistyped it,
the link went to someone else, and the page only offers "Logout", "Resend" and
"Confirm Email". Going back to Change Email sends them to the confirmation
page again.

They can't log in with the old address either, so the only way back is to
write to us.

Possible fixes:

- Keep the old email until the new one is confirmed, in a `pending_email` of
  its own. The user stays confirmed, and a mistake costs nothing.
- Or let an unconfirmed user correct their email from the confirmation page,
  with their password. That would fix [the same mistake when
  registering](../../feature/User/start-over-from-the-email-confirmation-page.md)
  too.
