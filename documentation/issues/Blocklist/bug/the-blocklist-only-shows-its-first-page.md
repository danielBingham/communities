---
status: backlog
severity: medium
labels: Blocklist,bug
code:
  - web-application/server/controllers/admin/BlocklistController.js
  - web-application/client/components/admin/Blocklist/BlocklistTable/BlocklistTable.js
---

## The Blocklist Only Shows Its First Page

The admin Blocklist page shows the 20 domains blocked first, and its page
controls don't show any others. So once there are more than 20, a site admin
can't see the newest ones, or unblock them. They're still blocked.

`createQuery()` always asks for page 1, whatever the request's `page` is, and
`BlocklistTable` calls `useBlocklistQuery()` without the page from the address.

Possible fix: read `page` in both, as `GET /users` and the lists of users do.

Once it's fixed, take the note off its case ("As a site admin, I can page
through a long blocklist.", in
`documentation/testing/test-cases/Blocklist/query/full-regression.md`). It
needs an integration test.
