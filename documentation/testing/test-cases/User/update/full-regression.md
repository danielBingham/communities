## [Update User](documentation/testing/test-cases/User/update/full-regression.md)

Cases covering the user updating their profile, preferences,
notifications, Multifactor Authentication, security fields and privacy
settings, and resetting a forgotten password.

### [Manual Regression](documentation/testing/test-cases/User/update/manual-regression.md)

### Full Regression

#### Pre-requisites

##### Profile

None.

The user update endpoint is not yet covered by the Integration suite.  All
profile update cases are defined in the Smoke Test and Manual Regression
sections above.

##### Preferences

None.

The user preferences endpoint is not yet covered by the Integration suite.
All preference cases are defined in the Manual Regression section above.

##### Notifications

None.

The notification settings endpoints are not yet covered by the Integration
suite.  All notification cases are defined in the Smoke Test and Manual
Regression sections above.

##### MFA

- [ ] User1 has been registered.

##### Security

None.

The email change and password change endpoints are not yet covered by the
Integration suite.  All security cases are defined in the Smoke Test and
Manual Regression sections above.

##### Privacy

None.

The user preferences endpoint is not yet covered by the Integration suite.
All preference cases are defined in the Manual Regression section above.

##### Username

- [ ] User1 has registered.
- [ ] A site admin has been created.

#### MFA

Cases cover Multifactor Authentication (MFA) setup.

- [ ] As a user who is not mid-MFA-setup, a setup verification is refused. (covered: integration)
    - As User1 (MFA not being set up):
        - Submit an MFA setup verification.
            - **Confirm the request is rejected.**

- [ ] As a user mid-MFA-setup, a verification with no token is refused. (covered: integration)
    - As User1:
        - Start MFA setup and reach the QR/secret screen.
        - Submit the verification with no token supplied.
            - **Confirm the request is rejected.**

#### Privacy

Cases covering the user updating their feed and display preferences.

- [ ] As a user, I can turn "Who can see your friends?" to "Friends" to show it to friends. (covered: integration)
    - As User1:
        - Navigate to User Menu -> Preferences.
        - Toggle "Who can see your friends?" to "Friends".
    - As User2:
        - Navigate to User1's profile page.
            - **Confirm User1's friends list is shown.**
    - As User3:
        - Navigate to User1's profile page.
            - **Confirm User1's friends list is NOT shown.**
    - As User4:
        - Navigate to User1's profile page.
            - **Confirm User1's friends list is NOT shown.**

- [ ] As a user, I can turn "Who can see your friends?" to "Friends of Friends" to show it to friends of my friends. (covered: integration)
    - As User1:
        - Navigate to User Menu -> Preferences.
        - Toggle "Who can see your friends?" to "Friends".
    - As User2:
        - Navigate to User1's profile page.
            - **Confirm User1's friends list is shown.**
    - As User3:
        - Navigate to User1's profile page.
            - **Confirm User1's friends list is NOT shown.**
    - As User4:
        - Navigate to User1's profile page.
            - **Confirm User1's friends list is NOT shown.**

- [ ] As a user, I can turn "Who can see your friends?" to "Anyone" to show it to friends of my friends. (covered: integration)
    - As User1:
        - Navigate to User Menu -> Preferences.
        - Toggle "Who can see your friends?" to "Friends".
    - As User2:
        - Navigate to User1's profile page.
            - **Confirm User1's friends list is shown.**
    - As User3:
        - Navigate to User1's profile page.
            - **Confirm User1's friends list is shown.**
    - As User4:
        - Navigate to User1's profile page.
            - **Confirm User1's friends list is shown.**

#### Username

- [ ] As a user, I can never change my username.
    - As User1:
        - Request to change your username, both with and without
          reauthenticating with your password.
            - **Confirm each request is refused, and your username is unchanged.**
    - As a site admin:
        - Request to change User1's username.
            - **Confirm the request is refused, and User1's username is unchanged.**

### [Permissions](documentation/testing/test-cases/User/update/permissions.md)
