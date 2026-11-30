## [Update SiteModeration](documentation/testing/test-cases/SiteModeration/update/manual-regression.md)

Test cases related to SiteModeration updating.  Who can act on posts and
comments that have been flagged for site moderation?

### [Smoke Test](documentation/testing/test-cases/SiteModeration/update/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] A Site admin user has been created.
- [ ] Several posts and comments have been flagged for site moderation, and
      their authors are available to log in as.
- [ ] The `feat-408-flag-profiles-and-groups` feature is enabled.
- [ ] User1 has been created.
- [ ] User5 and User6 have been created, and each has made a PUBLIC feed post
      and had their profile flagged.
- [ ] Two Public Groups, Group A and Group B, have been created, each with a
      post in it, and each has been flagged. User1 is a member of both.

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

#### Groups and profiles

- [ ] As a site moderator, rejecting a flagged profile hides it, and the user's posts, from everyone else.
    - As the site admin:
        - Go to Admin -> Moderation, find the flag on User5's profile and reject it.
    - As User1:
        - Go to User5's profile by its address.
            - **Confirm the profile can't be opened.**
        - Open User5's post by its link, and look for it in the Global feed.
            - **Confirm the post can't be opened, and isn't in the feed.**
    - As User5:
        - Go to your own profile.
            - **Confirm it's shown.**

- [ ] As a site moderator, rejecting a flagged group hides it, and its posts, from everyone but site moderators.
    - As the site admin:
        - Find the flag on Group A and reject it.
    - As User1:
        - Visit Group A by its address.
            - **Confirm the group can't be opened, although you're a member.**
        - Look for Group A in Find Groups and Your Groups, and for its post in your feed.
            - **Confirm neither the group nor its post is shown.**
    - As the site admin:
        - Visit Group A by its address.
            - **Confirm the group can be opened.**

- [ ] As a site moderator, approving a flagged group or profile leaves it as it was.
    - As the site admin:
        - Approve the flags on User6's profile and on Group B.
    - As User1:
        - Go to User6's profile and visit Group B.
            - **Confirm both open as before, with their posts.**
            - **Confirm each one's "More" menu shows "Approved", and can't be flagged again.**
