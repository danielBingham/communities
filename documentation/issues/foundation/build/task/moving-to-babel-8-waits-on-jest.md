---
status: backlog
severity: low
labels: foundation,build,task
code:
  - web-application/package.json
  - web-application/babel.config.js
  - package-lock.json
---

## Moving to Babel 8 Waits on Jest

The client is built and tested with Babel 7. Babel 8 is out, but three
things stand in the way:

- **Jest still uses Babel 7.** Jest 30.5.2, the latest, depends on
  `@babel/core` 7, and npm hoists that copy to the root, where `babel-jest`
  and `babel-loader` also land and load it. With Babel 8 in
  `web-application`, its presets then run on Babel 7's core and fail
  (`You gave us a visitor for the node type StructDeclaration but it's not a
  valid type in @babel/traverse 7.29.20`). Putting `@babel/core` 8 in the
  root's `devDependencies` makes 8 hoist instead, and the tests and the build
  then run, but `npm ls` fails on Jest's peer ranges (`@babel/core` ^7), and
  Babel doesn't support mixing 7 and 8.
- **New default targets.** `@babel/preset-env` 8 compiles for browserslist's
  `defaults` rather than down to ES5. `defaults` leaves out iOS 17, which the
  iOS app supports (its deployment targets are 17.0 and 17.6), so we'd need
  a `browserslist` of our own.
- **A failed image flashes and vanishes.** Under Babel 8, "As a user,
  corrupted images are rejected." fails. The server fails the job as it
  should, but in the browser the "Image failed to process" alert renders,
  the attachment goes back to "Processing…" in the next frame, and it's gone
  in the one after, about 25 ms in all, instead of the alert staying for its
  5 seconds. It's somewhere in `DraftFile`'s path from a failed job to the
  alert's `onClear`, and only shows with Babel 8's output: with modern
  targets Babel leaves `let` and `const` as they are, which can bring out
  bugs that Babel 7's `var` hid.

Possible fix: wait for a Jest release on Babel 8, then move
`web-application` to it with a `browserslist` that includes iOS 17, and find
the cause of the vanishing alert before releasing it.
