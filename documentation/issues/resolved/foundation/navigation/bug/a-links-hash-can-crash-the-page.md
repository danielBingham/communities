---
status: resolved
severity: medium
labels: foundation,navigation,bug
code:
  - web-application/client/lib/hooks/useScrollRestoration.js
  - web-application/client/pages/about/views/FrequentlyAskedQuestions.js
  - web-application/client/components/posts/PostComment/PostComment.js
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

## Resolution

Fixed under communities#689, in `fix-689-link-hash-can-crash-page`.

There were two more crashes than the one above, and now none of the three can
happen:

- **`useScrollRestoration`**, as above.
- **`FrequentlyAskedQuestions`** opened the question a link points to with a
  bare `decodeURIComponent()`, which throws on a malformed escape.
  `/about/faq#100%` did it.
- **`PostComment`**'s selector was always valid, but it scrolled to the comment
  without checking it was on the page, and a comment doesn't show until its
  moderations have loaded. If you opened a link to your own comment in a group,
  someone flagged it, and you edited it, the page crashed. It now waits for the
  moderations, then scrolls.

All three read the hash with `getHashId()` (`web-application/client/lib/links.js`),
which never throws, and find the element with `document.getElementById()`. A
hash that points to nothing is ignored.
