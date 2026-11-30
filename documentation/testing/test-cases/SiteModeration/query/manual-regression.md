## [Query SiteModeration](documentation/testing/test-cases/SiteModeration/query/manual-regression.md)

Cases covering the admin moderation queue: everything flagged to the site
moderators that still needs a decision.

Deciding on a flag is covered in
[Update SiteModeration](documentation/testing/test-cases/SiteModeration/update/).

### [Smoke Test](documentation/testing/test-cases/SiteModeration/query/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] User1 has been created, and more than 20 of User1's posts have been flagged.
- [ ] A site moderator has been created.

#### Cases

- [ ] As a site moderator, the queue only lists flags that still need a decision.
    - As the site moderator:
        - Approve one flag and reject another from the queue.
        - Refresh the queue.
            - **Confirm neither is listed any more.**

- [ ] As a site moderator, I can page through a long queue.
    - As the site moderator:
        - Open the moderation queue.
            - **Confirm it shows the first 20 flags, with paging controls.**
        - Go to the next page.
            - **Confirm the rest are listed, none repeated.**
