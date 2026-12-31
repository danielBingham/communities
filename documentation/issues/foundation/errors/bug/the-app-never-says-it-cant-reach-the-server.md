---
status: backlog
severity: medium
labels: foundation,errors,bug
code:
  - web-application/client/App.js
  - web-application/client/lib/hooks/useRetries.js
---

## The App Never Says It Can't Reach the Server

When the app opens and can't load its configuration from the server, it's meant
to say that it's retrying, and after 5 tries, "Failed to connect to the
backend. Try refreshing." It shows the loading spinner instead, for as long as
the server can't be reached. It does keep retrying, but waits half as long
again each time, so it can be slow to notice when the server's back.

`App` shows the spinner until both the initialization and the authentication
requests have been made, and authentication is only requested once
initialization succeeds. So the code that shows the messages is never reached
when initialization fails. If it were, it would crash: it uses `retries`, which
isn't defined, and `App`'s own errors are outside of its `ErrorBoundary`.

To see it, block `/api/0.0.0/system/initialization` in the browser's developer
tools and reload.

Possible fix: have `useRetries` return how many times it's tried, use that for
`retries`, and check whether initialization failed before checking whether
authentication has been requested. Limit how long `useRetries` waits.
