---
status: backlog
priority: unprioritized
labels: User,Authentication,feature
gh-issue: 451
code:
  - web-application/client/components/authentication/EmailConfirmationForm/EmailConfirmationForm.js
---

## Start Over From the Email Confirmation Page

Someone who mistypes their email when they register is stuck on the
confirmation page. The link went to someone else, and the page only offers
"Logout", "Resend" and "Confirm Email". Registering again with the right email
works, but not with the username they chose, since the first account has it.

GitHub's issue suggests a "Delete" button in place of "Logout", which deletes
the account and starts again. Letting them correct the email instead would
keep what they filled in, and would also fix [A Mistyped New Email Locks
Someone Out](../../bug/User/a-mistyped-new-email-locks-someone-out.md).
"Delete" shouldn't be offered to someone who got here by changing the email on
an account they've used.
