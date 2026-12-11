## [Query User](documentation/testing/test-cases/User/query/smoke-test.md)

Cases covering searching for and browsing lists of users.

### Smoke Test

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created.

#### Cases

- [ ] As a user, I can search for people by name on the Find Users page. (covered: e2e)
    - As User1:
        - Go to the Find Users page.
        - Enter part of User2's name in the search control.
            - **Confirm the list filters down to matching users.**
            - **Confirm User2 is present in the results.**
