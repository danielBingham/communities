---
status: backlog
severity: high
labels: foundation,modal,accessibility,bug
gh-issue: 439,440
code:
  - web-application/client/components/generic/modal/Modal.js
  - web-application/client/components/AreYouSure.js
---

## Dialogs Ignore Escape and Let the Focus Out

Two things people expect of a dialog, and that anyone using a keyboard or a
screen reader needs, are missing:

- **Escape doesn't close it.**
- **Tab leaves it.** After the last control in the dialog, the focus goes to
  the page behind, which is covered and marked as out of reach
  (`aria-modal="true"`).

`Modal` moves the focus into the dialog when it opens, but has no key handler.
To see both, open "View reactions" on a post with a reaction.

Possible fixes: use the browser's `<dialog>` with `showModal()`, which does
both, or add a key handler to `Modal` for Escape (unless `noClose` is set) and
to keep Tab inside. Closing should cancel whatever the dialog was asking
about, and give the focus back to what opened it. `AreYouSure` needs the same.
