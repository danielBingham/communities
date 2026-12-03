# Known Issues

Problems we know about and haven't fixed yet: what goes wrong, where, and
how we might fix it. Add one when you find a problem your change doesn't
fix, and remove it in the change that does.

## The Socket's Session Goes Stale

**Code:** `web-application/server/wsServer.js`,
`packages/backend/events.js`, `packages/backend/services/SessionService.js`

The socket server reads the session once, when the socket connects, and
keeps that copy for as long as the connection stays open. Nothing checks
it against the session store again, so a connection outlives the session
it was opened with. After a logout, a ban, a password change or reset, or
an account deletion deletes the session, its open sockets:

- stay connected, and keep receiving the user's events (notifications,
  job updates), and
- keep recording the user's activity (`users.active_date` and
  `user_activity_history`), so a banned user with a tab still open still
  counts as active.

Don't work around it by saving the socket's copy of the session: the store
saves with an upsert, so that would bring a deleted session back to life,
and undo anything else that's happened to the session since the socket
connected.

Possible fixes:

- Close a user's connections when their sessions are deleted. Their sockets
  can be on any web instance, so this would go through the events system's
  Redis channel, like the events themselves.
- Check the session against the store now and then (on a ping, say), and
  close the connection once it's gone.
