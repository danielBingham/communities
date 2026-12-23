# Writing Test Cases

The format of the manual test case files in `test-cases/`, which are also
the catalog of behavior the automated tests are organized around.

**Code:** `documentation/testing/test-cases/`,
`documentation/testing/test-index.md`

## Organization

Case files are organized by entity and action, matching the controllers.
Each action is a directory (`test-cases/Post/create/`,
`test-cases/PostComment/update/`) holding a file per suite and the action's
permission matrix:

| File | Holds |
| ---- | ----- |
| `smoke-test.md` | The Smoke Test cases. |
| `manual-regression.md` | The Manual Regression cases, where the action has any. Links to `smoke-test.md`. |
| `full-regression.md` | The Full Regression cases. Links to `manual-regression.md` (or `smoke-test.md` where there isn't one) and to `permissions.md`. |
| `permissions.md` | The action's permission cases: its whole permission matrix. A stub where it hasn't been written yet. |

An action with several flows groups each file's pre-requisites and cases by
flow (`test-cases/User/update/` has Profile, MFA, Reset Password and
others). Every action directory has a heading in `test-index.md`; add one
when you add a directory.

## A Suite File

- A heading naming the entity and action, linking to the file's own path
  (from the repository root, so it still works when copied into a run).
- A sentence saying what the cases cover.
- If the suite builds on another, a heading linking to that suite's file.
  Whoever runs the suite copies that file's content under the heading.
- A section for the suite: **Smoke Test**, **Manual Regression**, **Full
  Regression** or **Permissions**. In it, a **Pre-requisites** subsection
  (the users and data the cases need), then the cases, grouped into
  subsections by the feature they touch.
- In `full-regression.md`, a heading linking to `permissions.md` after the
  section.

Each case is in exactly one file, never repeated, except permission cases
still in the Smoke Test, which are in `permissions.md` too.

Once an action's cases are automated, it has no `manual-regression.md`. So far
that's the create, read, update and delete actions of Post and PostComment,
every action of Group, GroupMember and GroupModeration, the read and query
actions of User, the create, update and delete actions of Authentication, the
read, query, update and delete actions of UserRelationship, and the update
action of Notification. An action with cases the automated tests can't run
keeps a `manual-regression.md` with just those, as User's create, update and
delete do (cases that need an email inbox, a phone or a Stripe sandbox). A case
that's partly automated stays there, marked `(partially covered: e2e)` (or
`integration`), with a note saying what the test checks. See
[Testing Strategy](strategy.md).

## The Suites

- **Smoke Test**: the core interface and security cases covering the most
  used and most critical parts of the app. The whole suite can be run in a
  day or less.
- **Manual Regression**: the rest of the cases that need a person, which
  the automated tests don't cover.
- **Full Regression**: the cases the automated tests cover, kept as manual
  cases so the automated tests themselves can be checked by hand. In a file
  whose cases are automated, it's every case not in the Smoke Test, most
  marked covered and a few (unmarked) still run by hand.
- **Permissions**: the action's permission matrix, a reference for what
  each kind of user may and may not do. It's run with the Full Regression.

## Feature Cases

A feature case is a user story, with indented steps beneath it: the user to
act as, then each action, then the expected outcome in bold.

```
- [ ] As a user, I can do the action this test case describes.
    - As the user who should execute the action:
        - Perform an action.
            - **Confirm the expected outcome of the action.**
        - Perform a second action.
            - **Confirm the expected outcome of the second action.**
    - As a different user:
        - Perform an action.
            - **Confirm the expected outcome of the action.**
```

## Permission Cases

A permission case is one line: who, and the action they can or can't take,
bolded. They make permission matrices quick to write and read, and they go
in the action's `permissions.md`. A few Smoke Test cases are still permission
cases; they're in `permissions.md` too.

```
- [ ] A user **can** view a public post.
- [ ] A friend of user **can** view user's private post.
- [ ] A non-friend of user **cannot** view user's private post.
```

## Coverage Markers

A case covered by the automated tests is marked at the end of its first
line:

- `(covered: integration)`, `(covered: e2e)` or `(covered: e2e,
  integration)`: fully automated.
- `(partially covered: e2e)` or `(partially covered: integration)`: part
  of it is automated, and the rest still needs running by hand. A note under
  the case says what the test checks.

When you automate a case, add its marker in the same change.

## Example

`test-cases/Authentication/create/smoke-test.md`:

```
## [Create Authentication: Log In](documentation/testing/test-cases/Authentication/create/smoke-test.md)

Cases covering logging in.

### Smoke Test

#### Pre-requisites

- [ ] User1 has been registered.

#### Log in

- [ ] As a user, I can log in from the splash page. (covered: e2e)
    - As an unauthenticated user:
        - Go to the root `/` page, and click "Log in".
        - Enter User1's email and password into the login form.
            - **Confirm you're logged in by navigating and viewing posts.**
```

`test-cases/Authentication/create/full-regression.md`:

```
## [Create Authentication: Log In](documentation/testing/test-cases/Authentication/create/full-regression.md)

Cases covering logging in.

### [Smoke Test](documentation/testing/test-cases/Authentication/create/smoke-test.md)

### Full Regression

#### Pre-requisites

- [ ] User1 has been registered.

#### Log in

- [ ] As a user, I can only log in with the correct password. (covered: e2e, integration)
    - As an unauthenticated user:
        - Attempt to log in with User1's email and an incorrect password.
            - **Confirm login fails.**

### [Permissions](documentation/testing/test-cases/Authentication/create/permissions.md)
```
