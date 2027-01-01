---
status: backlog
severity: high
labels: foundation,list,bug
gh-issue: 462,363
code:
  - web-application/client/lib/hooks/useScrollRestoration.js
  - web-application/client/components/posts/PostList/PostList.js
  - web-application/client/lib/hooks/Post/usePostQuery.js
---

## Going Back to a List Loses Your Place

Opening a post from halfway down a feed and then going back doesn't go back to
the same place. The lists of people and groups do the same.

Each list clears what it loaded when the user leaves it, and loads it again
when they come back. The browser tries to restore the scroll position before
then, when the page is only as tall as its spinner, so it stops at the bottom
of that. In a feed 8,600 pixels tall, going back from 4,331 landed at 240.

To see it, scroll well down a profile with a few screens of posts, open one
from its date, and go back.

Possible fixes:

- Save the scroll position for each entry in the history, and restore it once
  the list has rendered.
- Keep the lists' data between pages, as [Fewer Spinners and
  Requests](../../../feature/foundation/caching/fewer-spinners-and-requests.md)
  would. The page is then full height straight away, and the browser's own
  restoring works.
