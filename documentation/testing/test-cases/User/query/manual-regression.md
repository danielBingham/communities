## [Query User](documentation/testing/test-cases/User/query/manual-regression.md)

Cases covering searching for and browsing lists of users.

### [Smoke Test](documentation/testing/test-cases/User/query/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created.
- [ ] User3 has been created and is friends with User1.

#### Cases

- [ ] As a user, I can search for people by name on the Your Friends page.
    - As User1:
        - Go to the Your Friends page.
        - Enter part of User3's name in the search control.
            - **Confirm the list filters down to matching friends.**
            - **Confirm User3 is present in the results.**

- [ ] As a user, I can search for people by name on the Pending -> Requests page.
    - As User1:
        - Send a friend request to User2.
        - Go to the Pending -> Requests page.
        - Enter part of User2's name in the search control.
            - **Confirm the list filters down to matching pending requests.**
