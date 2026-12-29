---
status: backlog
severity: medium
labels: User,SiteModeration,bug
code:
  - web-application/server/controllers/UserController.js
  - web-application/client/lib/hooks/User/useUserByUsername.js
---

## Site Moderators Can't Open a Banned User's Profile

`GET /user/:id` lets a site moderator see a banned user, but the profile page
shows them a 404. The page finds its user by their username, with
`GET /users?username=...`, and `parseQuery()` leaves everyone who isn't
`confirmed` out of that, for site moderators too.

Site admins can still find banned users in the admin user list.

Possible fixes:

- Have `parseQuery()` include banned users for site moderators when they ask
  for a username, and keep them out of the lists people browse.
- Get a profile by its username from an endpoint of its own, with the same
  permissions as `GET /user/:id`.

Once it's fixed, take the `skip` off the integration test of it ("GET /users
matches GET /user/:id for a banned user seen by a site moderator", in
`web-application/test/integration/suites/UserController/getUsers/permissions.spec.js`).
The test after it checks that the list leaves the user out, so it may need to
change too.
