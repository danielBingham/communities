## [Read SiteModeration](documentation/testing/test-cases/SiteModeration/read/smoke-test.md)

Cases covering reading a single site moderation: whether something has been
flagged or removed, and the moderator's reason.

### Smoke Test

#### Pre-requisites

- [ ] User1 has been created and has made a PUBLIC feed post.
- [ ] User2 has been created.
- [ ] A site moderator has been created.

#### Cases

- [ ] As the author, I can see why site moderators removed my post.
    - As User2:
        - Flag User1's post.
    - As the site moderator:
        - Reject the flag, giving the reason "Spam".
    - As User1:
        - Open the post.
            - **Confirm it says "Post removed by a Site moderator with explanation: Spam".**
