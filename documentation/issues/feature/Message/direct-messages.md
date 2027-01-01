---
status: backlog
priority: unprioritized
labels: Message,feature
gh-issue: 378
code:
  - web-application/server/wsServer.js
  - packages/backend/events
---

## Direct Messages

Let people send each other private messages.

Nothing is built. It's an epic. It needs decisions on who can message whom,
blocks, flagging and moderating something private, notifications, and
encryption. The WebSocket and the events system could carry messages as they
arrive.
