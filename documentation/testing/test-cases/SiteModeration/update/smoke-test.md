## [Update SiteModeration](documentation/testing/test-cases/SiteModeration/update/smoke-test.md)

Test cases related to SiteModeration updating.  Who can act on posts and
comments that have been flagged for site moderation?

### Smoke Test

#### Pre-requisites

- [ ] A Site admin user has been created.
- [ ] User1 has been created.
- [ ] User2 has been created and is friends with User1.
- [ ] Several posts have been flagged for site moderation.

#### Cases

- [ ] As a SiteAdmin, I can reject a flagged post.
    - As the Site admin:
        - Open the site moderation queue and reject a flagged post.
            - **Confirm the post is removed from the platform.**
    - As User2:
        - Attempt to view the rejected post.
            - **Confirm it is shown as removed by moderators rather than silently missing.**

- [ ] As a SiteAdmin, I can approve a flagged post.
    - As the Site admin:
        - Open the site moderation queue and approve a flagged post.
            - **Confirm the post remains visible.**
            - **Confirm the post leaves the moderation queue.**

- [ ] A non-admin **cannot** act on the site moderation queue.
    - As User1:
        - Attempt to open the site moderation queue.
            - **Confirm it is not offered and cannot be reached by URL.**
