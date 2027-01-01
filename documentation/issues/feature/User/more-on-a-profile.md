---
status: backlog
priority: unprioritized
labels: User,feature
gh-issue: 427,277
code:
  - web-application/client/pages/users/views/UserProfileEditForm.js
  - packages/shared/schema/User.js
  - database/initialization-scripts/schema.sql
---

## More on a Profile

Let people put more about themselves on their profile. Today it has a picture,
a name and 250 characters about them. Asked for so far:

- Pronouns.
- Links to their other accounts and sites, so that people can find them
  elsewhere (#277).
- Contact information.

Each needs a privacy setting, since profiles are open to everyone who's logged
in. Links need checking, as they do in posts (`isLinkable()`). An approved
profile goes back to being flaggable when it changes, so the new fields need
adding to `PROFILE_FIELDS`.
