---
status: resolved
severity: medium
labels: Authentication,bug
code:
  - web-application/client/components/authentication/LoginForm.js
  - web-application/client/components/authentication/MultifactorAuthentication/MultifactorAuthenticationForm/MultifactorAuthenticationForm.js
---

## The Login Form Gives the Wrong Wait

The login form answers every 429 with "Too many failed attempts.  Please wait 15
minutes and try again." That's right when the account is locked, but the rate
limit only lasts a minute. The Multifactor Authentication form says to wait 60
seconds, when the limit on codes lasts 30.

## Resolution

Fixed under communities-infrastructure#33, in
`security-33-proxy-ip-for-rate-limits`. Both forms show the server's message,
which says how long the limit that was reached lasts.
