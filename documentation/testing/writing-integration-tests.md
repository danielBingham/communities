# Writing Integration Tests

How to write an integration test: the shape of a spec file, setting up
through the API, testing permissions and errors, and cleaning up. Running
them is in [Integration Tests](integration-tests.md); the helpers are in
[The Shared Test Library](test-library.md).

**Code:** `web-application/test/integration/suites/`,
`web-application/test/lib/`

## Where a Test Goes

One file per route handler, named for the controller method:
`suites/<Controller>/<method>.spec.js`. Split a handler with many cases into
a directory of files by concern (`suites/PostController/getPosts/permissions.spec.js`).
Name the top-level `describe` for the route, as the API sees it:
`describe('DELETE /post/:postId/comment/:commentId/reaction', ...)`.

### Suites That Run in Parallel

`suites/PostCommentController/` tries out a layout whose files can all run at
the same time. Every handler is a directory, with a file per suite:

| File | Holds |
| ---- | ----- |
| `main.spec.js` | What the endpoint is for, and anything that doesn't belong in another suite. |
| `validation.spec.js` | The ids in the route, and the body. |
| `permissions.spec.js`, or `permissions/` | The permission matrix. A big one is a directory, with a file for each part of it (`feedPosts.spec.js`, `privateGroups.spec.js`). |
| `<feature>.spec.js` | One part of what the endpoint does: `blocks`, `moderation`, `notifications`, `activity`. |

Each suite is isolated: everything it checks belongs to the users it created.
So don't check anything site-wide, such as a feed's whole contents or a total,
that another suite could change. In `after()`, a suite deletes its groups and
then its users, which takes the rest with them.

Aim for a suite that runs in seconds, and never more than a few minutes. Setup
that suites share goes in a file beside them that isn't a spec
(`feedMatrix.js`, `groupMatrix.js`), and each suite calls it for a copy of its
own.

## The Shape of a Spec

`suites/CommentReactionController/deleteCommentReaction.spec.js` is a good
one to copy.

- **Create the file's users** in a `before()` at the top of the file with
  `createSuiteUsers()`, and delete them in an `after()` with
  `deleteSuiteUsers()` (`lib/testUsers.js`). See
  [The Fixture Users](test-library.md#the-fixture-users).
- **Log in once per file** in `before()` with `loginAs(key)`, and log out in
  `after()`. Use `initialize()` alone for an unauthenticated session.
- **Set up through the API** with the helpers in `test/lib`. If a helper you
  need doesn't exist, add it there (in the file for its entity), so the
  end-to-end tests can use it too.
- **Clean up** everything the file creates in `after()`, and start from a
  known state in `before()` (`deleteAllPostsForUser()`,
  `clearRelationship()`), since a file's `describe`s share its users.
- **Name tests** `Should ...`, saying the behavior: `Should let a confirmed
  friend view a PRIVATE post`.
- **Accounts a test changes for good** (deletes, bans, or changes the
  password, email or Multifactor Authentication of) are users of their own,
  named for the test (`user-delete-api-self`, `user-update-api-email`), or
  the test makes them itself with `createTestUsers()`.
  **Accounts a test registers or invites** get an address from
  `uniqueEmail()` (`lib/users.js`), and a site admin deletes them in
  `after()` with `deleteUserByEmail()`.
- **Emails can't be read**, so a test can't use a link the server emails
  (confirming an email, resetting a password, accepting an invitation). Leave
  those cases to the manual tests, or mark them partially covered.

## What to Assert

Each response is `{ status, ok, content, raw }`. Check the status and the
body:

- **Success:** the entity in `content.entity`, or the list in
  `content.list` and `content.dictionary`, and any relations the client
  depends on in `content.relations`.
- **Errors:** the status and `content.error.type` (`not-authenticated`,
  `not-found`, `invalid`, and so on). See
  [Server](../architecture/server.md#response-shapes).
- **The change itself:** read it back (a follow-up `GET`) when the response
  alone doesn't prove it happened, or didn't.

## Permissions

Test the permission matrix the action's `permissions.md` describes, one
`it` per role, in a `describe` per situation (`for PRIVATE posts`, `for Open
groups`). Set up a user in each role in `before()`, and use a small
assertion helper inside the file (`assertCanView(session, post)`) so each
row reads as one line.

The server answers 404 (`not-found`) when a user isn't allowed to see
something, so its existence doesn't leak, and 403 (`not-authorized`) when
they can see it but can't do what they asked. Test for exactly the status
and type it should give.

## Known Bugs

A test of behavior that's broken checks what it should do, and has the `todo`
option, saying what's wrong. It runs, and reports how it went, without failing
the run. Point to the bug's file in [`documentation/issues`](../issues/README.md)
in a comment above it, and say in the issue which tests to take the `todo` off
once it's fixed. Security issues aren't kept in this repository: for one of
those, say that its issue is in the infrastructure repository.

## Feature Flags

A test for a feature behind a flag checks the flag with
`isFeatureEnabled()` in `before()`, and calls `t.skip()` rather than
failing when it's off, as `deleteCommentReaction.spec.js` does.

## Finishing Up

Mark each case you automated `(covered: integration)` in its case file (see
[Writing Test Cases](writing-test-cases.md#coverage-markers)), and run the
whole suite once before you push: tests that pass alone can still interfere
with each other, through a site-wide list or count, say.
