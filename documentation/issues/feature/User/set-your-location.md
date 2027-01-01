---
status: backlog
priority: unprioritized
labels: User,location,feature
gh-issue: 164
code:
  - database/initialization-scripts/schema.sql
  - web-application/client/components/authentication/RegistrationForm.js
  - web-application/client/pages/users/views/UserProfileEditForm.js
---

## Set Your Location

Let people say where they live, to find the people around them. From GitHub's
issue:

- An optional location when registering, which completes as they type.
- Keep the point, and the city, county, state and country.
- Filter the list of people by each of those.
- Choose whether it shows on their profile, and how precisely. It's hidden
  unless they choose.

`users.location` is a PostGIS point that nothing sets. It's needed for [Search
for People by Location](search-for-people-by-location.md) and [Feeds for
Places](../foundation/feeds/feeds-for-places.md). Looking places up needs a
service, which shouldn't be told who's asking.
