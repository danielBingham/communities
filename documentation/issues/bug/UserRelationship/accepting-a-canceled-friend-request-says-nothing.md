---
status: backlog
severity: medium
labels: UserRelationship,bug
gh-issue: 239
code:
  - web-application/client/components/friends
  - web-application/server/controllers/UserRelationshipController.js
---

## Accepting a Canceled Friend Request Says Nothing

If someone cancels a friend request while the other person has it open,
pressing "Accept" makes the request disappear and nothing else. It looks as if
it was accepted, but they aren't friends.

The server answers correctly, with a 404. The client reloads the list, which
no longer has the request, and the error goes with it.

To see it, open Requests, cancel the request from the sender's account, and
press "Accept".

Possible fix: say "That request was canceled", somewhere that stays after the
list reloads.
