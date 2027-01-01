---
status: backlog
priority: unprioritized
labels: File,feature
gh-issue: 370
code:
  - worker/jobs
  - packages/backend/services/FileService.js
  - packages/backend/daos/FileDAO.js
---

## Clean Up Orphaned Files

Some uploaded files aren't used by anything: a `files` row that no post,
profile, group or link preview points to, or an object in storage with no row.
An upload for a post that's never made leaves one, for example. They take up
space, and they're people's pictures that we've no reason to keep.

Add a worker job that runs on a schedule, finds both, and deletes them. It
should leave anything recent, since a file is uploaded before the post it's
for. It would be our first repeating job.
