---
status: backlog
severity: medium
labels: User,bug
gh-issue: 197
code:
  - packages/backend/services/email/PostmarkEmailDriver.js
  - packages/backend/services/UserService.js
---

## Some Refused Emails Are Reported as Server Errors

When Postmark refuses an address, we only recognize one of its errors: 406, an
address that has bounced before, which we report as an invalid email. Any
other becomes a server error. That includes 300, an address Postmark says
isn't valid, which is the user's to fix.

The original report was an address without an "@". Our own validation catches
that now, so this takes an address that we accept and Postmark doesn't. By
then the account has been created, so trying again with a corrected address
leaves the first one behind.

This is from the code and GitHub's log: the local email driver never refuses
anything, so I haven't reproduced it.

Possible fix: treat Postmark's 300 as `invalid-email` too. It needs a unit
test of the driver with each code.
