## [Delete Authentication: Log Out](documentation/testing/test-cases/Authentication/delete/smoke-test.md)

Cases covering logging out.

### Smoke Test

#### Pre-requisites

- [ ] User1 has been registered.
- [ ] User1 has Multifactor Authentication enabled, with an authenticator app
      enrolled and their recovery codes saved.
- [ ] An email client (mailinator) is available for User1's address.

#### Log out

- [ ] As a user, I can log out. (covered: e2e, integration)
    - As User1:
        - Make a draft post, but don't post it.
        - Select UserMenu -> Logout
            - **Confirm that you are logged out and no longer authenticated.**
        - Log in.
            - **Confirm draft post has been cleared.**

- [ ] As a user, actions in a stale tab are rejected after I have logged out and back in. (covered: e2e)
    - As User1:
        - Log in and open the app in two tabs (Tab A and Tab B).
        - In Tab A, log out and then log back in.
        - In Tab B (still showing the old session), attempt a state-changing action (e.g. post or edit profile).
            - **Confirm the action is rejected rather than silently succeeding.**
