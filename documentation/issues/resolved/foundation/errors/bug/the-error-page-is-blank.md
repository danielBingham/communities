---
status: resolved
severity: medium
labels: foundation,errors,bug
code:
  - web-application/client/App.js
  - web-application/client/errors/ErrorBoundary.js
  - web-application/client/components/header/CommunitiesLogo.js
---

## The Error Page Is Blank

When something in the client crashes, `ErrorBoundary` is meant to show its "You
found a Bug!" page, with ways to report the bug and a button to continue. What
shows is an empty page.

The error page's header is `CommunitiesLogo`, which is a `NavLink`, and a
`NavLink` can only be shown inside React Router's `Router`. `App` puts the
`ErrorBoundary` outside the `Router`, so the error page crashes as well, and
there's nothing left to catch that.

To see it, open `/about#1` (see [A Link's # Part Can Crash the
Page](../../../../foundation/navigation/bug/a-links-hash-can-crash-the-page.md)).

Possible fix: show the logo in the error page as a plain `<a href="/">`, like
its other links, which also gets the user out of the broken client. Test
`ErrorBoundary` without a `Router` around it.

## Resolution

Fixed under communities#688, in `fix-688-blank-error-page`.

`CommunitiesLogo` asks React Router whether it's inside a `Router`, with
`useInRouterContext()`. Inside one it's still a `NavLink`, and outside of one,
as in the error page, it's a plain `<a href="/">`, which reloads the app. Unit
tests cover the logo in both places, and `ErrorBoundary` around a `Router` with
a page that crashes.
