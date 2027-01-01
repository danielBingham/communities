# The Shared Test Library

What the integration and end-to-end tests share: how each suite creates the
users it logs in as, and the test endpoints that create them. The helpers for
calling the API and setting up data are in the same directory, one file per
entity.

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

### Visitors

The rate limits that go by IP address don't count the tests' own requests, in
development or on staging. To test one of those limits, make the requests as an
ordinary visitor's browser would, with `lib/visitors.js`. Use a route that does
nothing and that nobody will miss, since you share the limit with everyone at
your address.

## Sockets

`socket.js` opens the WebSocket as a session, the way the apps do, with
Node's built-in WebSocket client: `openSocket(session)`, `ping(socket)` and
`closeSocket(socket)`. It sends `API_ROOT`'s origin as the `Origin`, as a
browser would, since webpack's dev server refuses a proxied WebSocket
without one. The server closes a socket when its session ends:
`waitForClose(socket)` waits for that, and `ping(socket)` checks that it
hasn't. Its URL is `/socket` on `API_ROOT`'s host; set
`WS_HOST` if the socket is somewhere else. Opening a socket records its
user as active, which the stats tests read through `stats.js`. Locally they
check the counts exactly; on a shared server like staging, where real users
are active too, only that they went up (`isSharedServer()`).

## Notifications

`notifications.js` reads a user's notifications. The worker makes them after
the request that causes them has been answered, so
`waitForNotificationLinkingTo(session, text)` waits for one, by an id in its
link. It needs the worker running.

## The Run and Its Suites

A **suite** is a spec file: Node's test runner gives each one a process of
its own. Suites run at the same time as each other (the end-to-end ones do),
as other people's runs, and, on staging, as other people. So what a suite
makes is marked with one or both of these, from `suite.js`:

- **The run ID** (`getRunId()`): 8 hex digits, one for the whole run.
- **The suite ID** (`getSuiteId()`): 6 hex digits, one for each suite.

They keep a suite's fixtures and content from colliding with anyone else's,
and let it find exactly what it made.

`setup.js` runs once before the first suite and once after the last (the npm
scripts pass it to Node's test runner with `--test-global-setup`). Before,
it makes the run ID, and checks that the server will create users for the
tests, so a run that can't work stops before it starts. After, it deletes
any users the suites left behind.

## The Fixture Users

Each suite creates the users it logs in as, through the
[test endpoints](#the-test-endpoints), and deletes them when it's done, with
`testUsers.js`:

```javascript
before(async function() {
    await createSuiteUsers({
        'user1': { name: 'Test User1' },
        'user-site-admin': { name: 'Test User Site Admin', siteRole: 'admin' }
    })
})

after(async function() {
    await deleteSuiteUsers()
})
```

A key (`'user1'`) only has to be unique within the suite. The tests ask for
the user by it: `loginAs('user1')`, `getFixture('user1')`, and
`openAs('user1')` in the end-to-end tests. An entry has a `name`, and
optionally a `status`, a `siteRole`, `multifactor: 'enabled'`, a moderated
profile, or the `notices` it has already seen; `testUsers.js` describes each.

**A test that changes a user makes its own.** The suite's users are shared by
its tests, so they're for tests that only act as them: posting, commenting,
making friends. A test that changes the account itself (its profile, its
settings, its password, its email, its Multifactor Authentication, its
status), or deletes it, creates a user with `createTestUsers()`, which
deletes them when the test ends, whether it passes or fails:

```javascript
it('As a user, I can change my password.', async function(t) {
    await createTestUsers(t, { 'user-change-password': { name: 'Test User Change Password' } })
```

**What a user is called.** The name ends in the suite ID (`Test User1
3fa9c1`), so searching for it finds this suite's user and no one else's. Use
the fixture's `name`, rather than what the entry says. The username is
`test-<run>-<suite>-<key>`, and the email is
`communities-test-<run>-<suite>-<n>@mailinator.com`. The password is random,
and never leaves the suite's process.

**What a new user has seen.** The API ignores notices, but the client
doesn't: it sends a user who hasn't accepted the Terms of Service to
`/accept-terms-of-service`, and shows the welcome notice over any page until
it's seen. So a fixture has seen both, unless its `notices` say otherwise.

**What deleting a user deletes.** Everything of theirs: sessions,
relationships, notifications, posts, comments and memberships. So a suite
doesn't clean those up itself. It doesn't delete the groups they made: a
suite deletes its groups first.

**What's left behind.** Interrupting a run with Ctrl-C stops the suites
before they can delete their users. Each suite keeps a record of the users
it hasn't deleted yet, in a temporary directory (`leftovers.js`), which
`setup.js` deletes them from, saying whose they were, and fails the run if it
can't. The groups they'd made stay, with no one in them. A run that's killed
outright leaves its users on the server too; nobody has their passwords.

### Accounts the Tests Make

An account a test registers or invites gets an email from
`uniqueEmail(label)` (`users.js`): like the fixtures', with the label and a
random suffix, at Mailinator. `uniqueUsername()`, `uniquePassword()` and
`birthdateYearsAgo(years)` fill in the rest of a registration. A site admin
finds such an account, in any status, with `findUserByEmail()`, and cleans
it up with `deleteUserByEmail()`. Nothing else deletes it.

## The Test Endpoints

`POST /test/user` and `DELETE /test/user/:id` only exist when the server
runs in development or on staging with a `test.secret` configured
(`COMMUNITIES_TEST_SECRET` locally), and only answer requests carrying both
`X-Communities-Platform: test` and `X-Communities-Test-Secret`.
`POST /test/user` can create accounts in states registration can't
(confirmed, banned, an admin, with MFA). `DELETE /test/user/:id` only
deletes accounts whose email follows the fixture pattern.

Locally, the tests read the secret from the same `.env` the server uses.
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
