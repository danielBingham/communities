## [Query SiteModeration](documentation/testing/test-cases/SiteModeration/query/smoke-test.md)

Cases covering the admin moderation queue: everything flagged to the site
moderators that still needs a decision.

Deciding on a flag is covered in
[Update SiteModeration](documentation/testing/test-cases/SiteModeration/update/).

### Smoke Test

#### Pre-requisites

- [ ] User1 has been created and has made a PUBLIC feed post.
- [ ] User2 has been created and has commented on User1's post.
- [ ] A Public Group, Public Group, has been created.
- [ ] User3 has been created.
- [ ] A site moderator has been created.
- [ ] The `feat-408-flag-profiles-and-groups` feature is enabled.

#### Cases

- [ ] As a site moderator, I can see everything flagged for site moderation.
    - As User3:
        - Flag User1's post, User2's comment, Public Group, and User1's profile.
    - As the site moderator:
        - Open the admin area and choose "Moderation".
            - **Confirm the post, the comment, the group and the profile are each listed, oldest first.**

- [ ] As a user, I can't open the admin moderation queue.
    - As User3:
        - Go to `/admin/moderation`.
            - **Confirm the admin area doesn't open.**
