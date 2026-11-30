## [Create SiteModeration](documentation/testing/test-cases/SiteModeration/create/smoke-test.md)

Test cases related to SiteModeration creation.  Who can flag posts and
comments for site moderation?

### Smoke Test

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created and is friends with User1.
- [ ] User3 has been created and is **not** friends with User1.
- [ ] A site moderator has been created.

#### Cases

- [ ] As a user, I can flag a public post for Site Moderators.
    - As User1:
        - Create a public post.
    - As User3:
        - Flag User1's public post for Site Moderators.
            - **Confirm the flag is accepted and a confirmation is shown.**
    - As a site moderator:
        - Open the site moderation queue.
            - **Confirm the flagged post is listed with its reason.**

- [ ] As a user, I can flag a private post I can see for Site Moderators.
    - As User1:
        - Create a private post.
    - As User2:
        - Flag User1's post for Site Moderators.
            - **Confirm the flag is accepted.**

- [ ] A user **cannot** flag a post they can't see.
    - As User1:
        - Create a private post.
    - As User3:
        - Attempt to find User1's post.
            - **Confirm the post cannot be seen and no flag control is offered.**
