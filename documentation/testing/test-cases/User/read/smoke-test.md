## [Read User](documentation/testing/test-cases/User/read/smoke-test.md)

Cases covering viewing a user's profile and the fields that are disclosed to
each kind of viewer.

NOTE: This file is new.  It gives the manual counterparts for the
`GET /user/:id` Integration suite, which previously had no manual test case
definitions.

### Smoke Test

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created and is **not** friends with User1.
- [ ] User3 has been created and is friends with User1.
- [ ] User4 has been created and has blocked User2.
- [ ] A site moderator has been created.

#### Cases

- [ ] As a user, my password and multifactor secrets are never disclosed to anyone. (covered: integration)
    - As User1:
        - With browser developer tools open (Network tab), load your own profile page.
            - **Confirm no password or multifactor secret appears in any response.**
        - Load User2's profile page.
            - **Confirm no password or multifactor secret appears in any response.**
    - As a site moderator:
        - Load User1's profile page.
            - **Confirm no password or multifactor secret appears in any response.**

- [ ] As a user, another user's email is never disclosed to me. (covered: integration)
    - As User2:
        - Load User1's profile page.
            - **Confirm User1's email is not shown or present in the response.**
    - As User3 (User1's friend):
        - Load User1's profile page.
            - **Confirm User1's email is not shown or present in the response.**
    - As a site moderator:
        - Load User1's profile page.
            - **Confirm User1's email is not shown or present in the response.**

- [ ] As a user who has been blocked, I cannot view the blocker's profile. (covered: integration)
    - As User2 (blocked by User4):
        - Attempt to load User4's profile page.
            - **Confirm the profile is not found.**
    - As User4 (the blocker):
        - Load User2's profile page.
            - **Confirm the profile loads.**
