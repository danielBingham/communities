---
status: backlog
severity: low
labels: Authentication,task
code:
  - database/initialization-scripts/schema.sql
  - packages/backend/daos/UserDAO.js
---

## Unused Multifactor Attempt Columns

`users.authentication__multifactor_failed_attempts` and
`users.authentication__multifactor_last_attempt_date` used to count wrong
multifactor codes. `MultifactorAuthenticationService` counts them in Redis now,
so nothing reads or writes the columns.

They were left so that the release that stopped using them could be rolled back.

Possible fix: a migration that drops both, once that release has been out for a
while. Take them out of `schema.sql`, and the comments about them out of
`UserDAO`.
