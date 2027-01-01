---
status: resolved
severity: medium
labels: User,Authentication,bug
code:
  - web-application/server/controllers/UserController.js
---

## Changing a Password While Locked Out Is a Server Error

Changing an email or password takes the current password, and entering the
wrong one 10 times locks the account, as it does when logging in. After that
`PATCH /user/:id` answers with a 500, and the form says that something went wrong
on the server.

## Resolution

Fixed under communities-infrastructure#33, in
`security-33-proxy-ip-for-rate-limits`. It answers with a 429 that says to wait
15 minutes.
