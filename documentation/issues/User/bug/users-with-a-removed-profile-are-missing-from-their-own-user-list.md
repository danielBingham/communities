---
status: backlog
severity: low
labels: User,SiteModeration,bug
code:
  - web-application/server/controllers/UserController.js
---

## Users With a Removed Profile Are Missing From Their Own User List

When site moderators reject a user's profile, `GET /user/:id` still shows it to
that user, but `GET /users` leaves them out of their own results.
`parseQuery()` hides rejected profiles from everyone but site moderators,
without an exception for the user themselves.

The app doesn't depend on it: it already has the logged in user, so their own
profile page still opens.

Possible fix: except the current user in `parseQuery()`'s check. Better, have
both endpoints use one permission check: `getUser()`, `parseQuery()` and
`UserPermissions.canViewUser()` each have their own, and they don't agree.

Once it's fixed, take the `skip` off the integration test of it ("GET /users
matches GET /user/:id for a rejected profile seen by that user themselves", in
`web-application/test/integration/suites/UserController/getUsers/permissions.spec.js`),
and remove the test after it, which checks that they're left out.
