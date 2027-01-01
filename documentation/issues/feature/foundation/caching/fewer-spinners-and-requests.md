---
status: backlog
priority: unprioritized
labels: foundation,caching,feature
gh-issue: 643,366,314,142
code:
  - web-application/client/lib/hooks
  - web-application/client/state
---

## Fewer Spinners and Requests

Keep what the client has loaded between pages, show it straight away, and
refresh it in the background. Today each page clears what it loaded, and shows
spinners until it's loaded again. It's worst on a slow connection.

There's a plan, which was put off in December 2026 until the end-to-end tests
could cover it. Three earlier issues are part of it:

- **Ask for each thing once** (#142, #314). Parts of a page that need the same
  group or post each used to ask for it. They share some requests now, and a
  group's page with four posts sent each request once, but that depends on the
  order things render in.
- **Remember what isn't there** (#366). When someone has no subscription to a
  post, or no relationship with a user, the response leaves it out. The client
  can't tell that from not having asked, so it may ask again and get a 404.
