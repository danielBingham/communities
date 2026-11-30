## [Update SiteModeration](documentation/testing/test-cases/SiteModeration/update/manual-regression.md)

Test cases related to SiteModeration updating.  Who can act on posts and
comments that have been flagged for site moderation?

### [Smoke Test](documentation/testing/test-cases/SiteModeration/update/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] A Site admin user has been created.
- [ ] Several posts and comments have been flagged for site moderation, and
      their authors are available to log in as.

#### Posts

- [ ] As a SiteAdmin, I can reject a flagged post with a reason.
    - As the Site admin:
        - Reject a flagged post and supply a reason.
            - **Confirm the reason is recorded.**
    - As the post's author:
        - **Confirm a notification of the moderation decision is received.**
        - Open the post.
            - **Confirm the reason is shown.**

- [ ] As a SiteAdmin, I can approve a flagged post with a reason.
    - As the Site admin:
        - Approve a flagged post and supply a reason.
            - **Confirm the reason is recorded and the post remains visible.**

#### Comments

- [ ] As a SiteAdmin, I can reject a flagged comment.
    - As the Site admin:
        - Reject a flagged comment.
            - **Confirm the comment is removed from the post.**

- [ ] As a SiteAdmin, I can reject a flagged comment with a reason.
    - As the Site admin:
        - Reject a flagged comment and supply a reason.
            - **Confirm the reason is recorded.**
    - As the comment's author:
        - **Confirm a notification of the moderation decision is received.**

- [ ] As a SiteAdmin, I can approve a flagged comment.
    - As the Site admin:
        - Approve a flagged comment.
            - **Confirm the comment remains visible and leaves the queue.**

- [ ] As a SiteAdmin, I can approve a flagged comment with a reason.
    - As the Site admin:
        - Approve a flagged comment and supply a reason.
            - **Confirm the reason is recorded and the comment remains visible.**

#### The moderation queue

- [ ] As a SiteAdmin, the queue distinguishes pending, approved and rejected items.
    - As the Site admin:
        - Open the site moderation queue.
            - **Confirm pending, approved and rejected items are distinguishable.**
            - **Confirm each entry shows who flagged it and why.**

- [ ] As a SiteAdmin, I can reverse a moderation decision.
    - As the Site admin:
        - Reject a flagged post, then approve it.
            - **Confirm the post returns to the platform.**
