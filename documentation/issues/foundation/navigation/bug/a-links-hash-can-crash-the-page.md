---
status: backlog
severity: medium
labels: foundation,navigation,bug
code:
  - web-application/client/lib/hooks/useScrollRestoration.js
---

## A Link's # Part Can Crash the Page

`useScrollRestoration` finds the part of the page a link points to with
`document.querySelector(location.hash)`, which throws when what's after the `#`
isn't a valid CSS selector: one that starts with a number, or that contains a
`?`, `=` or `/`. Nothing catches it, so the page crashes. `/about#1` does it.

None of our own links do this, but someone could follow one from elsewhere, or
one with something added to its end.

Possible fix: use `document.getElementById(decodeURIComponent(location.hash.slice(1)))`,
allowing for a hash `decodeURIComponent` can't read. `PostComment` calls
`querySelector` with the hash as well, but only once it matches
`#comment-<id>`, which is always valid.
