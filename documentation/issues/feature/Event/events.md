---
status: backlog
priority: unprioritized
labels: Event,Post,feature
gh-issue: 20
code:
  - database/initialization-scripts/schema.sql
---

## Events

Let people create events and invite others to them. From GitHub's issue:

- Someone can create an event with a name, a start and an end, and a
  description.
- They can invite people to it.
- The people invited can say whether they plan to come.
- They can comment on it, and its creator is notified.

Nothing is built, but `posts.type` already has an `event` value. It's an epic:
it needs a design of its own, including whether a group can have events.
