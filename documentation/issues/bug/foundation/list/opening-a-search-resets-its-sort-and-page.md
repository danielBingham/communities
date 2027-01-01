---
status: backlog
severity: high
labels: foundation,list,bug
code:
  - web-application/client/components/ui/List/SearchControl/SearchControl.js
---

## Opening a Search Resets Its Sort and Page

A list keeps its search, sort and page in the address, so
`/groups/find?q=garden&sort=newest&page=2` should open the second page of
the groups found for "garden", newest first. It does, for a fifth of a second.
Then `SearchControl` runs the search again, as though it had just been typed,
which sorts the list by relevance and goes back to the first page:
`/groups/find?q=garden&sort=relevance`.

So it happens on reloading a list that's been searched, coming back to one
from a page it links to, or following a link to one. It's every list with a
search box, whose field is in the address: Discover Groups and Discover Friends
are the two we've seen it in.

`SearchControl`'s effect on `search` calls `executeSearch()` 200 milliseconds
after the text changes, and it counts the text it starts with, from the
address, as a change.

Possible fixes:

- In the effect, only search when the text isn't what the address already has.
- Search from the text box's change handler, rather than an effect, so only
  typing does it.
