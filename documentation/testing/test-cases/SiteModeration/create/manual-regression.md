## [Create SiteModeration](documentation/testing/test-cases/SiteModeration/create/manual-regression.md)

Test cases related to SiteModeration creation.  Who can flag posts and
comments for site moderation?

### [Smoke Test](documentation/testing/test-cases/SiteModeration/create/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created and is friends with User1.
- [ ] User3 has been created and is **not** friends with User1.
- [ ] User4 has been created and is friends with User1.

#### Comments

- [ ] As a user, I can flag a comment on a public post for Site Moderators.
    - As User1:
        - Create a public post.
    - As User2:
        - Comment on User1's post.
    - As User3:
        - Flag User2's comment.
            - **Confirm the flag is accepted.**

- [ ] As a user, I can flag a comment on a private post I can see for Site Moderators.
    - As User1:
        - Create a private post.
    - As User2:
        - Comment on User1's private post.
    - As User4:
        - Flag User2's comment.
            - **Confirm the flag is accepted.**

- [ ] A user **cannot** flag a comment on a private post they can't see.
    - As User1:
        - Create a private post.
    - As User2:
        - Comment on User1's post.
    - As User3:
        - Attempt to find User2's comment.
            - **Confirm the comment cannot be seen and no flag control is offered.**

#### The flag interface

- [ ] As a user, flagging asks me for a reason.
    - As User3:
        - Flag a public post for Site Moderators.
            - **Confirm a reason is requested before the flag is submitted.**
        - Cancel the prompt.
            - **Confirm no flag is recorded.**

- [ ] As a user, I cannot flag the same post twice.
    - As User3:
        - Flag a public post, then attempt to flag it again.
            - **Confirm the second flag is refused or the control is disabled.**
