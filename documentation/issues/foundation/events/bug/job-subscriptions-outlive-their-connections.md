---
status: backlog
severity: low
labels: foundation,events,bug
code:
  - packages/backend/events/JobEvents.js
---

## Job Subscriptions Outlive Their Connections

When a socket closes, `JobEvents.unregisterConnection()` should remove its
subscriptions to jobs, but it never removes any. Subscriptions are kept by
action, queue, job, user and then connection, and it leaves out the queue: it
goes through the queues as if they were jobs, and looks for the user among
the job ids.

So when someone closes or reloads a page that's showing an upload, or loses
their connection, its subscription stays behind until the instance restarts:

- Each one takes up a little memory.
- If the job is updated after that, the instance tries to send the update to
  the closed connection, and logs the error "Attempt to send an event to a
  non-existent connection." Nothing is sent, and nothing goes wrong for the
  user: the client subscribes again when it reconnects.

`unsubscribe()` does remove the connection, but leaves the empty objects for
its user and job behind, so every job that's subscribed to leaves something.

Possible fix: go through the queues as well in `unregisterConnection()`, and
in both methods, delete the user and the job once they have nothing left in
them. `JobEvents.spec.js` doesn't test closing a connection, so add that.
