---
status: backlog
severity: medium
labels: UserRelationship,bug
code:
  - web-application/server/controllers/UserRelationshipController.js
  - packages/backend/daos/UserRelationshipDAO.js
---

## Friend Requests Sent at the Same Moment Aren't Confirmed


When a user sends a friend request to someone who's already sent them one,
`postUserRelationships()` confirms the friendship instead. It looks for the
other request and then inserts its own, with nothing to stop another
request landing in between: `user_relationships` has no unique constraint on
a pair of users. So when two people add each other at the same moment, both
requests can be inserted, and there are two pending relationships between
them instead of one confirmed friendship.

The client and the server can then each go by a different one of the two, so
"Accept" may be refused (a 403) and appear to do nothing. Rejecting or
cancelling the request deletes both, and they can start again.

Possible fixes:

- Add a unique index on the pair, whichever order they're in
  (`LEAST(user_id, friend_id), GREATEST(user_id, friend_id)`), in a migration
  that first merges any duplicates there are, and have
  `postUserRelationships()` confirm the existing request when its insert
  conflicts.
- Take a lock on the pair (a PostgreSQL advisory lock, say) around the check
  and the insert.

Once it's fixed, have the end-to-end test of two users adding each other
(`web-application/test/e2e/suites/UserRelationship/create.spec.js`) click
both buttons together, and mark its case fully covered.

