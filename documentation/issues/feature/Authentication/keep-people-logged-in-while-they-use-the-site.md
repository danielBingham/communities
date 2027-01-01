---
status: backlog
priority: unprioritized
labels: Authentication,feature
gh-issue: 492
code:
  - web-application/server/session.js
  - packages/session/index.js
---

## Keep People Logged In While They Use the Site

People expect to stay logged in to something they use every day. On the web
they're logged out 30 days after they last logged in, however often they
visit. The browser's cookie is set at log in to expire in 30 days and never
sent again.

On the server, each request already moves the session's own expiry 30 days on.
So the apps, which keep the session ID themselves, should stay logged in for
as long as they're opened once a month.

GitHub's issue suggests refresh tokens. `rolling: true` in
`createSessionParser()`, which sends the cookie again with each response,
would do what it asks for the web with much less. Refresh tokens would be
worth their weight if we wanted short sessions as well, or sessions longer
than 30 days of inactivity.
