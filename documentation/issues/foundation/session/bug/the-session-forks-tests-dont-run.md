---
status: backlog
severity: low
labels: foundation,session,bug
code:
  - packages/session/index.js
  - packages/session/test/session.js
  - package.json
---

## The Session Fork's Tests Don't Run

`packages/session`, our fork of express-session, logs through the logger
it's given (`options.logger`, or `req.logger` during a request). The Mocha
tests it inherited were never updated for that: `createSession()` in
`test/session.js` doesn't pass a logger, so the middleware throws
`TypeError: Cannot read properties of undefined (reading 'verbose')`, and
121 of the 145 tests fail (`npm test -w packages/session`). The root's
`npm test` doesn't run them, and neither does CI, so nothing notices.

With a no-op logger in `createSession()`, 143 pass. The other two expect
only the session data and the cookie to be enumerable, and the fork adds
`platform`:

- "should only have session data enumerable (and cookie)"
- "req.session should not have enumerable methods"

So any change to the fork goes untested.

Possible fix: pass a no-op logger in `createSession()`, update the two
tests for `platform`, and add the fork's tests to the root's `npm test`.
