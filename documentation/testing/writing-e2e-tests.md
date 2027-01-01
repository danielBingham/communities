# Writing End-to-End Tests

How the end-to-end tests work, and the standards every test follows so they
read alike and say plainly what they check. Running them is in
[End-to-End Tests](e2e-tests.md).

**Code:** `web-application/test/e2e/suites/`, `web-application/test/e2e/lib/`

## How They Work

- **Windows.** Each test file starts one browser. A test opens a window for
  each user it acts as with `openAs(key)` (`lib/browser.js`), each with its
  own cookies and local storage, so two users can be open at once and
  nothing one test leaves behind (a draft, say) reaches the next.
  `openLoggedOut()` opens one that isn't logged in, for registering, or for
  logging in through the login page. `cleanUp(t)` closes them after each
  test.
- **Logging in.** In the browser the session is a cookie. `openAs()` logs
  each user in once, through the API as the client does, and later windows
  reuse that session. A test that logs out asks for its own session,
  `openAs(key, { fresh: true })`, so it doesn't end the shared one.
- **Rate limits.** Some of the API's rate limits are for each IP address, and
  every file that's running shares one. So each window carries a cookie that tells
  the server it's one of the tests' (`server/testBrowser.js`), whose requests
  don't count, in development and on staging. The limits on wrong passwords
  and wrong Multifactor Authentication codes are for each account, so they
  still apply, and the tests test them.

## Share Nothing with the Other Files

The files run at the same time as each other, against the same server, and
on staging so does everyone else. So a file only looks at, counts and changes
what it made itself:

- **Users.** Each file creates its own with `createSuiteUsers()` in its
  `before`, and deletes them with `deleteSuiteUsers()` in its `after`. A test
  that changes a user (their profile, settings, password, status, ...) makes
  one of its own with `createTestUsers()`. See
  [The Fixture Users](test-library.md#the-fixture-users).
- **Content.** Each test posts text from `uniqueText()` (`lib/posts.js`),
  and names groups with a `uniqueTag()` (`lib/groups.js`). Both have the
  suite's ID in them.
- **Lists.** A list that isn't one user's own (all groups, all users, the
  moderation queues, a public feed) has other files' entries in it, coming
  and going. Check that it has the entries the test made and expects, and
  doesn't have the ones the test made and doesn't expect. Never check how
  long it is, what comes first, or that it's the same as it was. To check an
  order, or paging, narrow the list to the test's own entries first, by
  searching for the suite's ID.
- **Site-wide settings** (a feature flag, say) would change every file's
  tests: no end-to-end test changes one.

## Organization

The files follow the manual test cases: one file per entity and action, so
the cases in `documentation/testing/test-cases/Post/update/` are automated in
`suites/Post/update.spec.js`. In a file, an `it` for each case, named as the
case is, and a `describe` for each subsection of the case files (Post
Drafts, say) that has cases in it.

## Tags

Each test is tagged with every suite it's in: `full-regression` always, and
`smoke-test` too if its case is in the action's `smoke-test.md`.

```javascript
it('As a user, I should be able to make a post.', { tags: [ 'smoke-test', 'full-regression' ] }, async function() {
it('As a user, I should be able to post long strings without breaking the app.', { tags: [ 'full-regression' ] }, async function() {
```

The Smoke Test runs with `--experimental-test-tag-filter=smoke-test`; a Full
Regression runs every test without a filter. A filter silently leaves out
any untagged test, so `checkSuite(t)` (`lib/suites.js`), in every file's
`afterEach`, fails any test not tagged `full-regression`. Tags for narrower
suites (`permissions`, say) can go alongside. Tags are experimental in Node
24, so the scripts run with `--disable-warning=ExperimentalWarning`.

## Set Up Through the API, Act in the Browser

What a case starts from (a post to edit, with its image or link, a
friendship) is set up through the API with the shared helpers in
`test/lib`. The case's own steps happen in the browser. Deleting the file's
users deletes what they made, except groups, which the file deletes in its
`after`.

A user's browser session keeps the settings it logged in with. A test that
sets them up through the API opens the user's first window after that, or
opens one with `openAs(key, { fresh: true })`.

## Wait for the Page, Then Assert on It

Each outcome a case confirms is an assertion from `node:assert`: what
should be on the page *and* what shouldn't. Waiting is only for the page to
be ready to check; never let a wait be the check.

```javascript
// Wait for the page to load...
await postLib.waitForPermalinkPage(page)

// ...then assert on what it shows: the post, with the edit...
const postLocator = postLib.getPostById(page, original.id)
assert.equal(await postLib.getPostContent(postLocator).innerText(), edited)

// ...and without the text it had before.
assert.equal(await page.getByText(original.content).count(), 0)
```

- **Waiting.** Wait for what tells you the page has loaded, not for the
  thing you're about to check: `waitForPostList()`,
  `waitForPermalinkPage()`, `page.waitForURL()` after navigating, or
  `locator.waitFor()` on something that loads separately.
  `waitForLinkPreview()` waits for the post form's preview; `waitForMedia()`
  waits for a post's image or video to load.
  With several files running, the page can be slow at any point, so make
  sure what you wait for can't already be true: a list of members says it has
  '0 Members' while it loads, too (`checkListsLoaded()`, `lib/wait.js`). And
  `page.waitForResponse()` only says the server has answered. If nothing on the
  page says it has the answer, use `waitForPageToCatchUp()`.
- **Asserting.** Compare what the page shows to exactly what you expect:
  `innerText()` for text, `inputValue()` for a field, `getAttribute()` for
  a link. `assert.equal(await locator.count(), 1, message)` says what's
  missing better than a timeout. `count()` doesn't wait, so to assert
  something is absent, the page must have loaded first.
- **Things that settle on their own time** (a menu closing, a
  notification the worker sends): retry the assertion itself with
  `eventually()` (`lib/wait.js`).
- **Every "Confirm..."** in the case is an assertion in the test.
- **Actions wait for themselves.** Helpers that act (`submitPost()`,
  `saveEdit()`, `deletePost()`, `react()`, `attachMedia()`) wait for their
  action to finish, and fail with what the page says if it doesn't.
  `chooseFiles()` is the exception: it only picks files, for tests of files
  that should be refused.

## Find What You Check by What Doesn't Change

Find an element by something that doesn't depend on the answer. A post set
up through the API has an id: get it with `getPostById()` and assert its
content. Finding it with `getPostByText()` and the text you expect would
only find it if the test had already passed. For a post made in the
browser, find it by the unique text it was given, then assert its content
in full.

Helpers in `lib/` find elements by role and accessible name
(`page.getByRole('button', { name: 'Edit Post' })`), the way a person or a
screen reader does, and only fall back on markup (an id, a class) when
there's nothing else, with a comment saying why.

## Name Things for What They Are

A helper that gets something from the page without acting is named
`get...()`: `getPostById()` returns a Locator, `getPermalink()` a value. A
helper named for an action (`openPostForm()`, `editPost()`) does it.
Assertions stay in the tests. Document helpers, in `lib/` and inline in a
test file, to the [JSDoc](../standards/jsdoc.md) standard.

A test file that imports a whole helper library names it for its entity
with `Lib` on the end, so it doesn't read as a list of entities:

```javascript
const postLib = require('../../lib/posts')
const commentLib = require('../../lib/comments')
```

A variable or parameter that holds a Locator ends in `Locator`, and is
named for what it finds, so it can't be mistaken for an entity: `post` is
the Post a test made through the API, `postLocator` that post on the page.

```javascript
const post = await createPost(user1.session, user1.user.id, { visibility: 'public', content: text })
const postLocator = postLib.getPostById(page, post.id)
```

A helper takes the fixtures it works with as parameters (the users, the
posts, the windows), rather than reading them from the test file around it,
so a call says what it does to what. The page or Locator it works in comes
first, then the rest:

```javascript
// Opens User1's post. `openPost(page)` would hide whose post, and which.
const postLocator = await openPost(page, user1, post)
```

If a helper does build a fixture in, because every test that calls it means
the same one, its name says so: `openUser1sPublicPost(page)`, not
`openPost(page)`.

## Media and Links

- **Images and videos** are the files in `test/lib/fixtures/assets/`, named
  by `getMedia(key)`: three `.jpg` photos, a `.png`, a large `.mp4` and a
  short `.mov`. `getCorruptedMedia(key)` makes a corrupted copy in memory.
  Tests attach them through the file chooser (`attachMedia()`,
  `lib/media.js`) and wait for the worker to process them. Processing
  scales images and videos to 650 pixels wide, which is how the tests tell
  what's shown has been processed.
- **Links** are to two posts on the Communities News page (`NEWS_LINKS`).
  The server fetches each once per environment for its preview. They're on
  production, which the windows won't load, so a test that follows a link
  checks the new tab asked for it rather than what it shows.
- **YouTube** links aren't tested, since they'd depend on YouTube.

## Accounts and Notifications

- **Accounts a test changes** (their profile, settings, password, email,
  Multifactor Authentication or status, or deletes) are its own, from
  `createTestUsers()`, named for the test (`user-delete`,
  `user-change-password`). It doesn't matter if the test has already deleted
  them.
- **Accounts a test registers or invites** get an address like the
  fixtures' (`uniqueEmail()`, `lib/users.js`), and a site admin deletes them
  in the file's `after` (`deleteUserByEmail()`).
- **Emails and push notifications** can't be checked: the confirmation,
  reset and invitation links are only ever emailed. A case that follows one
  stops short of it, or has a site admin confirm the account in its place,
  and is marked partially covered.
- **Notifications that arrive live**, without the page loading again (the
  only way the app shows a desktop notification), only reach a page once it
  has subscribed to them over its WebSocket. `openLiveNotifications()`
  (`lib/app.js`) opens the notification menu and waits for that, so a test
  triggers the notification after it. `waitForNotification()` doesn't need
  it: it loads the page again until the notification's there.
- **Notifications that all read alike** ("Test User1 3fa9c1 sent you a friend
  request.") could be left from another test in the file. Mark the user's
  notifications read first (`markNotificationsRead()`), then look for an
  unread one (`getUnreadNotifications()`), both in `lib/app.js`.
- **Counting a user's notifications** needs a user nothing else notifies,
  like `user-notification-menu` in `suites/Notification/query.spec.js`: the
  worker may still be sending another test's. Making friends notifies both
  users, so a test that counts doesn't.
- **Desktop notifications** are checked by recording each one the app makes
  (`recordDesktopNotifications()`, `lib/users.js`) in a window that stays on
  its page while the notification arrives. `clickDesktopNotification()` tells
  the app one was clicked. The windows have already allowed them;
  `openAs(key, { fresh: true, allowNotifications: false })` opens one that
  hasn't been asked.

## Finishing Up

Mark each case you automated `(covered: e2e)`, or `(partially covered:
e2e)` if part still needs a person, in its case file (see
[Writing Test Cases](writing-test-cases.md#coverage-markers)).
