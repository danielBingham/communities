---
status: backlog
severity: high
labels: foundation,feeds,bug
code:
  - web-application/client/components/feeds/menu/FeedMenu.js
---

## The Feed Menu Opens the Wrong Parts

The feed menu remembers which of its parts were open, but "Your Feeds" and
"Group Feeds" are saved under the same key, `FeedMenu.feedsIsOpen`. After a
reload both open, or both stay closed, by whichever was pressed last.

To see it, open "Your Feeds" in the desktop sidebar and reload. "Group Feeds"
is open too.

Possible fix: give `groupsIsOpen` a key of its own, `FeedMenu.groupsIsOpen`.
