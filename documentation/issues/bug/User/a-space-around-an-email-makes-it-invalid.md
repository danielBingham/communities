---
status: backlog
severity: high
labels: User,Authentication,bug
gh-issue: 565
code:
  - web-application/client/lib/validation/user.js
  - web-application/client/components/authentication/RegistrationForm.js
  - web-application/client/components/authentication/LoginForm.js
  - web-application/client/components/authentication/AcceptInvitationForm.js
  - web-application/client/pages/users/views/ChangeEmailForm.js
---

## A Space Around an Email Makes It Invalid

An email with a space before or after it is refused when registering, logging
in, accepting an invitation or changing an email: "Must be a valid email
address." The address looks right, since the space can't be seen. Phone
keyboards often add one when they complete an email.

The server trims emails before it checks them. The forms don't, and they never
send it.

Possible fix: trim the email in the client's `validateEmail()`, and where each
form reads it to submit.
