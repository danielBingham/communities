---
status: backlog
priority: unprioritized
labels: Authentication,User,feature
gh-issue: 22
code:
  - web-application/client/components/authentication/LoginForm.js
  - web-application/server/controllers/AuthenticationController.js
  - packages/backend/services/AuthenticationService.js
---

## Log In With a Username

The log in form only takes an email. Usernames are unique too, so it could
take either.

`AuthenticationService` looks the user up with `WHERE email = $1`, and the
form refuses anything that isn't an email. Usernames can't contain an "@", so
what was typed says which one it is. The answer to a failed log in has to stay
the same for both.
