---
status: backlog
severity: low
labels: foundation,build,bug
code:
  - web-application/webpack.config.js
---

## Changing an Import Can Stop the Dev Server

With `npm run dev` running, saving a client file can stop webpack's dev server
with `Error: Child compilation has already started`. Express and the worker keep
running, but nothing answers on port 3000 until you restart `npm run dev`.

It happens when the edit changes what the file imports from a package webpack
knows has no side effects, such as adding `useInRouterContext` to
`CommunitiesLogo`'s import from `react-router-dom`. Other edits are fine.

webpack (5.114.5) reuses the last build's modules when it rebuilds. When an edit
like this means it can't, it drops the new build partway and starts another.
`html-webpack-plugin` (5.6.8) doesn't expect a second build to start before the
first one finishes, and throws. Both are the latest versions as of December
2026.

Possible fixes: report it to `html-webpack-plugin` and upgrade once it's fixed,
or pin webpack to a release from before it reused modules this way.
