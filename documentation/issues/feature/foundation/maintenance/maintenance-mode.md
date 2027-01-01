---
status: backlog
priority: unprioritized
labels: foundation,maintenance,feature
gh-issue: 608
code:
  - web-application/server/app.js
  - web-application/client/App.js
---

## Maintenance Mode

A way to take the site down on purpose, with a page that says so, for the rare
work that needs it: most likely a change to the database. There isn't one, so
people would see errors.

It has to work while the database is down, so it can't be a feature flag. The
apps need to understand it as well: they load their pages from the device, and
would only see the API fail.
