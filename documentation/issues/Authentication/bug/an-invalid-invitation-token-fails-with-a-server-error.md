---
status: backlog
severity: low
labels: Authentication,bug
code:
  - web-application/server/controllers/AuthenticationController.js
  - packages/backend/services/TokenService.js
---

## An Invalid Invitation Token Fails With a Server Error

`POST /authentication` with an invitation `token`, in place of an email and
password, answers with a 500 when the token doesn't exist, has expired, or is
of another type. It should be a 403, as it is for a wrong password.

`TokenService.validateToken()` throws a `ServiceError` with the type
`not-found`, `expired`, `invalid` or `wrong-type`, and `postAuthentication()`
doesn't map any of them to a `ControllerError`.

The app can't reach it. Accepting an invitation goes through `PATCH /tokens`,
which handles them, and nothing in the client logs in with a token.

Possible fixes:

- Map those types to the same `authentication-failed` as the rest.
- Remove logging in with a token, since nothing uses it.

Once it's fixed, take the `skip` off the integration test of it ("Should reject
an invalid invitation token", in
`web-application/test/integration/suites/AuthenticationController/postAuthentication.spec.js`),
and have it expect the 403: for now it expects the 500.
