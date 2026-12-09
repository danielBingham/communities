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

## Stored Contribution Amounts Go Stale

**Code:** `packages/backend/services/ContributionService.js`,
`packages/backend/daos/StripeCustomerDAO.js`

`stripe_customers.amount` keeps each linked Stripe Customer's monthly
contribution, so contributions can be totaled from the database. It's only
refreshed when we read or change the Customer's subscriptions: when its user
opens the Contribution page, cancels or changes a contribution there, or
deletes their account. Anything that happens on Stripe's side isn't seen
until then:

- a contribution changed or cancelled through Stripe's portal login, or in
  the Stripe Dashboard,
- a subscription Stripe cancels after its payments keep failing,
- a new contribution made with an email we haven't linked yet.

So totals from the database can be off until those users next visit the
page, and contributors who never come back stay as they were.

Possible fixes:

- Handle Stripe's `customer.subscription.created`, `.updated` and
  `.deleted` webhooks, and refresh the Customer's amount (and link new
  Customers by email) when they arrive.
- Refresh every linked Customer on a schedule, with a worker job.
