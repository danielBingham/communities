# The Shared Test Library

What the integration and end-to-end tests share: the fixture users they log
in as, and the test endpoints that create them. The helpers for calling the
API and setting up data are in the same directory, one file per entity.

**Code:** `web-application/test/lib/`,
`web-application/server/controllers/TestController.js`

## Sessions

The helpers act like the mobile apps: they send `X-Communities-Platform:
test`, so the session ID travels in the `X-Communities-Auth` header rather
than a cookie. `loginAs(key)` (`authentication.js`) logs in as a fixture
user and returns `{ session, user, fixture }`; pass `session` to any helper.

Logging in or out, registering, and finishing Multifactor Authentication
setup each give the session a new ID, in the same header. The helpers that
make those requests keep `session` on it with `useAuthHeader(response,
session)`. `getSessionUser(session)` says who a session is logged in as, or
null once it has ended.

## Sockets

`socket.js` opens the WebSocket as a session, the way the apps do, with
Node's built-in WebSocket client: `openSocket(session)`, `ping(socket)` and
`closeSocket(socket)`. Its URL is `/socket` on `API_ROOT`'s host; set
`WS_HOST` if the socket is somewhere else. Opening a socket records its
user as active, which the stats tests read through `stats.js`. Locally they
check the counts exactly; on a shared server like staging, where real users
are active too, only that they went up (`isSharedServer()`).

## Notifications

`notifications.js` reads a user's notifications. The worker makes them after
the request that causes them has been answered, so
`waitForNotificationLinkingTo(session, text)` waits for one, by an id in its
link. It needs the worker running.

## The Fixture Users

`setup.js` runs once before the first test file and once after the last
(the npm scripts pass it to Node's test runner with
`--test-global-setup`). Before the tests, it creates every user in
`fixtures/users.js` through `POST /test/user`, each with a username and
email unique to the run (`test-<run>-<key>`,
`communities-test-<run>-<n>@mailinator.com`) and a random password only
this run knows. The runner hands them to each test process in an
environment variable, so they're never written anywhere.

After the tests (passed, failed, or interrupted with Ctrl-C), `setup.js`
deletes them all through `DELETE /test/user/:id`, and fails the run if it
can't. It skips any a test has already deleted: the User delete tests
delete theirs. A run that's killed outright leaves its users behind; nobody
has their passwords.

Fixtures are shared by every file in a run, so a test starts from a known
state in `before()` and cleans up what it made in `after()`.

### A Suite's Own Users

A suite that shares nothing with the others can run in parallel with them.
`createSuiteUsers({ author: {}, siteModerator: { siteRole: 'moderator' } })`
(`suiteUsers.js`) creates users for one suite, by the role each plays in it,
and logs them in: each is `{ session, user, fixture }`, as from `loginAs()`.
Call it in `before()`, and `deleteSuiteUsers(users)` in `after()`, which
deletes everything they made too, except groups: delete those first.

They go through the same test endpoints as the fixtures (`testUsers.js` holds
what the two share), so a test process that uses them reads the test secret
as `setup.js` does. A run that's killed leaves them behind like the fixtures.
Their emails start with `communities-test-<run>-suite-`.

### Accounts the Tests Make

An account a test registers or invites gets an email from
`uniqueEmail(label)` (`users.js`): like the fixtures', with the label and a
random suffix, at Mailinator. `uniqueUsername()`, `uniquePassword()` and
`birthdateYearsAgo(years)` fill in the rest of a registration. A site admin
finds such an account, in any status, with `findUserByEmail()`, and cleans
it up with `deleteUserByEmail()`.

### Adding or Changing a Fixture

Edit `fixtures/users.js`. An entry describes the account: its `name`, and
optionally a `status`, a `siteRole`, `multifactor: 'enabled'`, a flagged
profile, or the `notices` it has already seen.

The API ignores notices, but the client doesn't: it sends a user who hasn't
accepted the Terms of Service to `/accept-terms-of-service`, and shows the
welcome notice over any page until it's seen. So every fixture the
end-to-end tests log in as has `notices: NOTICES_SEEN`. Leave it off a
fixture meant for testing those flows.

## The Test Endpoints

`POST /test/user` and `DELETE /test/user/:id` only exist when the server
runs in development or on staging with a `test.secret` configured
(`COMMUNITIES_TEST_SECRET` locally), and only answer requests carrying both
`X-Communities-Platform: test` and `X-Communities-Test-Secret`.
`POST /test/user` can create accounts in states registration can't
(confirmed, banned, an admin, with MFA). `DELETE /test/user/:id` only
deletes accounts whose email follows the fixture pattern.

Locally, `testUsers.js` reads the secret from the same `.env` the server uses.
For staging, pass it in the environment; see
[Integration Tests](integration-tests.md#staging).

## Staying Off Production

Every API request goes through `fetchEndpoint.js`, which refuses an
`API_ROOT` on production: `communities.social` or any host under it except
`staging.communities.social`. `socket.js` refuses a socket URL there the
same way. The end-to-end tests also check `BASE_URL`,
and abort any request the page makes to production. The fixtures' email
addresses are at `mailinator.com`, so anything staging does send goes
somewhere harmless.
