## [Update User](documentation/testing/test-cases/User/update/manual-regression.md)

Cases covering the user updating their profile, preferences,
notifications, Multifactor Authentication, security fields and privacy
settings, and resetting a forgotten password.

### [Smoke Test](documentation/testing/test-cases/User/update/smoke-test.md)

### Manual Regression

#### Pre-requisites

##### Preferences

- [ ] User1 has registered and has friends.
- [ ] The `feat-491-mutual-friends` feature is off.

##### Notifications

- [ ] User1 has registered.
- [ ] User2 has registered.
- [ ] User1 and User2 are friends, and each has made a PUBLIC feed post.
- [ ] An email client (mailinator) is available for User1's address.
- [ ] User1 has the iOS or Android app installed and is logged in, with push
      notifications allowed.

##### MFA

- [ ] User1 has been registered and has Multifactor Authentication enabled.
- [ ] An email client (mailinator) is available for User1's address.

##### Security

- [ ] User1 has registered and has Multifactor Authentication enabled.
- [ ] User2 has registered.
- [ ] An email client (mailinator) is available for the addresses under test.

##### Reset Password

- [ ] User1 has been registered.
- [ ] User1 has Multifactor Authentication enabled, with an authenticator app
      enrolled and their recovery codes saved.
- [ ] An email client (mailinator) is available for User1's address.
- [ ] A second browser or profile (Browser B) is available for the
      multi-session cases.

Each case left here needs an email inbox or a phone, at least in part, but
Show Friends, which the app only offers with a feature off.

#### Preferences

Cases covering the user updating their feed and display preferences.

##### Show Friends

NOTE: The Preferences page only offers Show Friends while the
`feat-491-mutual-friends` feature is off. With it on, the Privacy page's
"Who can see your friends?" takes its place.

- [ ] As a user, I can turn Show Friends off.
    - As User1:
        - Navigate to User Menu -> Preferences.
        - Toggle Show Friends to "off".
        - Navigate to your profile page.
            - **Confirm your friends list is not shown.**

- [ ] As a user, I can turn Show Friends back on.
    - As User1:
        - Navigate to User Menu -> Preferences.
        - Toggle Show Friends to "on".
        - Navigate to your profile page.
            - **Confirm your friends list is shown.**

#### Notifications

Cases covering the user updating their profile to toggle Notifications.

##### All Notifications

###### Email

- [ ] As a user, I should not receive Email notifications when All Notifications: Email is turned off. (partially covered: e2e)
    - NOTE: The end-to-end test checks the switches, and that both
      notifications reach the notification menu. That no email arrives needs a
      person.
    - As User1:
        - Navigate to User Menu -> Notifications, and turn off "Email" under
          All Notifications.
            - **Confirm "Email" is off for every notification on the page.**
    - As User2:
        - Comment on User1's post.
        - Mention User1 in a comment on your own post.
    - As User1:
        - **Confirm both notifications appear in the notification menu.**
        - **Confirm no email arrives for either.**

- [ ] As a user, I should receive Email Notifications when All Notifications: Email is turned on. (partially covered: e2e)
    - NOTE: The end-to-end test checks the switches. That the email arrives
      needs a person.
    - As User1:
        - Navigate to User Menu -> Notifications, and turn on "Email" under
          All Notifications.
            - **Confirm "Email" is on for every notification on the page.**
    - As User2:
        - Comment on User1's post.
    - As User1:
        - **Confirm an email arrives for the comment.**

- [ ] As a user, I should not receive Email notifications when a specific notification is turned off, if All Notifications: Email is turned on. (partially covered: e2e)
    - NOTE: The end-to-end test checks the switches, and that the comment
      reaches the notification menu. Which emails arrive needs a person.
    - As User1:
        - Navigate to User Menu -> Notifications. With "Email" on under All
          Notifications, turn off "Email" for "Comments on Subscribed Posts".
            - **Confirm "Email" under All Notifications is still on.**
    - As User2:
        - Comment on User1's post.
    - As User1:
        - **Confirm the comment notification appears in the notification menu, and no email arrives.**
    - As User2:
        - Mention User1 in a comment on your own post.
    - As User1:
        - **Confirm an email arrives for the mention.**

- [ ] As a user, turning on a specific notification should turn All Notifications: Email back on when it is off. (partially covered: e2e)
    - NOTE: The end-to-end test checks the switches. Which emails arrive needs
      a person.
    - As User1:
        - Navigate to User Menu -> Notifications, and turn off "Email" under
          All Notifications.
        - Turn on "Email" for "Mentions in Comments".
            - **Confirm "Email" under All Notifications shows on again.**
            - **Confirm "Email" is still off for "Comments on Subscribed Posts".**
    - As User2:
        - Mention User1 in a comment on your own post.
    - As User1:
        - **Confirm an email arrives for the mention.**
    - As User2:
        - Comment on User1's post.
    - As User1:
        - **Confirm no email arrives for the comment.**
        - Turn "Email" under All Notifications off and back on, so every
          notification sends emails again.

###### Mobile

- [ ] As a user, I should not receive mobile notifications when All Notifications: Mobile is turned off. (partially covered: e2e)
    - NOTE: The end-to-end test checks the switches, and that both
      notifications reach the notification menu. That no push notification
      arrives needs a person.
    - As User1:
        - Navigate to User Menu -> Notifications, and turn off "Mobile" under
          All Notifications.
            - **Confirm "Mobile" is off for every notification on the page.**
    - As User2:
        - Comment on User1's post.
        - Mention User1 in a comment on your own post.
    - As User1:
        - **Confirm both notifications appear in the notification menu.**
        - **Confirm no push notification arrives on the phone for either.**

- [ ] As a user, I should receive mobile notifications when All Notifications: Mobile is turned on. (partially covered: e2e)
    - NOTE: The end-to-end test checks the switches. That the push
      notification arrives needs a person.
    - As User1:
        - Navigate to User Menu -> Notifications, and turn on "Mobile" under
          All Notifications.
            - **Confirm "Mobile" is on for every notification on the page.**
    - As User2:
        - Comment on User1's post.
    - As User1:
        - **Confirm a push notification arrives on the phone for the comment.**

- [ ] As a user, I should not receive a Mobile notification when All Notifications: Mobile is turned on, but a more specific Mobile notification is turned off. (partially covered: e2e)
    - NOTE: The end-to-end test checks the switches, and that the comment
      reaches the notification menu. Which push notifications arrive needs a
      person.
    - As User1:
        - Navigate to User Menu -> Notifications. With "Mobile" on under All
          Notifications, turn off "Mobile" for "Comments on Subscribed Posts".
            - **Confirm "Mobile" under All Notifications is still on.**
    - As User2:
        - Comment on User1's post.
    - As User1:
        - **Confirm the comment notification appears in the notification menu, and no push notification arrives on the phone.**
    - As User2:
        - Mention User1 in a comment on your own post.
    - As User1:
        - **Confirm a push notification arrives on the phone for the mention.**

- [ ] As a user, turning on a more specific Mobile notification should turn All Notifications: Mobile on. (partially covered: e2e)
    - NOTE: The end-to-end test checks the switches. Which push notifications
      arrive needs a person.
    - As User1:
        - Navigate to User Menu -> Notifications, and turn off "Mobile" under
          All Notifications.
        - Turn on "Mobile" for "Mentions in Comments".
            - **Confirm "Mobile" under All Notifications shows on again.**
            - **Confirm "Mobile" is still off for "Comments on Subscribed Posts".**
    - As User2:
        - Mention User1 in a comment on your own post.
    - As User1:
        - **Confirm a push notification arrives on the phone for the mention.**
    - As User2:
        - Comment on User1's post.
    - As User1:
        - **Confirm no push notification arrives on the phone for the comment.**
        - Turn "Mobile" under All Notifications off and back on, so every
          notification sends mobile notifications again.

##### Friends

NOTE: Cases for the Friends notification group have not been written yet.

##### Posts

NOTE: Cases for the Posts notification group have not been written yet.

##### Post Comments

NOTE: Cases for the Post Comments notification group have not been written yet.

##### Groups

NOTE: Cases for the Groups notification group have not been written yet.

##### Moderation

NOTE: Cases for the Moderation notification group have not been written yet.

#### MFA

Cases cover Multifactor Authentication (MFA) setup.

- [ ] As a user with MFA enabled, I should be able to disable MFA. (partially covered: e2e)
    - NOTE: The end-to-end test disables it, and logs in again without a code.
      The email about the change needs a person.
    - As User1:
        - From the UserMenu select "Multifactor Authentication".
        - Click "Disabled Multifactor Authentication".
            - **Confirm email notification of MFA change recieved.**

#### Security

Cases covering the user updating their security fields.

##### Change Email

- [ ] As a user with MFA enabled, confirming a changed email while logged out does not bypass MFA.
    - As User1 (with MFA enabled):
        - While logged in, change the email address, then log out.
        - Follow the confirmation link sent to the new address while logged out.
            - **Confirm the email is confirmed but I am NOT logged in, and I am redirected to the login page.**
        - Log in with email and password.
            - **Confirm the MFA screen is shown and a valid TOPT token is required.**

- [ ] As a user, an email confirmation link can only be used once.
    - As a new user:
        - Register and receive the confirmation email.
        - Follow the confirmation link.
            - **Confirm confirmation succeeds.**
        - Follow the same confirmation link again.
            - **Confirm the link is now rejected with an invalid-token error.**

- [ ] As a user, an expired email confirmation link is rejected.
    - As a new user:
        - Register but do not confirm.
        - Wait longer than 1 day, then follow the confirmation link.
            - **Confirm the link is rejected with an invalid/expired-token error.**
        - Request a new confirmation email and follow the fresh link.
            - **Confirm the fresh link works.**

- [ ] As a user, I cannot use an email confirmation token that belongs to a different account.
    - As User1:
        - Change email to generate email confirmation link.
    - As User2:
        - Change email to generate email confirmation link.
    - As User1:
        - Attempt to use User2's confirmation link.
            - **Confirm error and User2 not confirmed.**
        - Confirm email with User1's confirmation link.
            - **Confirm success.**
        - Attempt to use User2's confirmation link.
            - **Confirm error and User2 not confirmed.**

#### Reset Password

Cases covering resetting a forgotten password.

All of the reset password cases follow the link in a reset email, so none of
them can be automated.

- [ ] As a user with MFA enabled, resetting my password should still require TOPT token to login.
    - As User1:
        - Log out.
        - Click "Forgot password?"
        - Enter User1's email.
            - **Confirm reset email received.**
        - Follow link in reset email.
        - Enter new password.
            - **Confirm success message and redirect to log in form.**
        - Log in with email and new password.
            - **Confirm MFA screen shown.**
        - Enter invalid TOPT token.
            - **Confirm error.**
        - Enter valid TOPT token.
            - **Confirm log in success.**

- [ ] As a user, a password reset link can only be used once.
    - As User1:
        - Log out and click "Forgot password?"
        - Enter User1's email and follow the link in the reset email.
        - Enter a new password and submit.
            - **Confirm success and redirect to login.**
        - Navigate back to the same reset link (browser back or paste the URL again).
            - **Confirm the link is now rejected with an invalid-token error.**

- [ ] As a user, an expired password reset link is rejected.
    - As User1:
        - Log out and click "Forgot password?"
        - Enter User1's email but do not open the link yet.
        - Wait longer than 30 minutes, then follow the link in the reset email.
            - **Confirm the link is rejected with an invalid/expired-token error.**
        - Request a new reset.
            - **Confirm a fresh link works.**

- [ ] As a user, resetting my password logs out all of my other sessions.
    - As User1:
        - Log in on Browser A and, separately, on Browser B.
        - On Browser A, log out and complete the "Forgot password?" reset flow with a new password.
        - Return to Browser B and attempt to navigate or post.
            - **Confirm Browser B's session is no longer authenticated.**

- [ ] As a user, I am not automatically logged in after resetting my password.
    - As User1:
        - Complete the "Forgot password?" reset flow with a new password.
            - **Confirm I land on the login page and am not authenticated.**
        - Log in with the new password.
            - **Confirm success.**

- [ ] As a user, the reset password form validates the new password.
    - As User1:
        - Log out.
        - Open a valid reset link.
        - Enter a new password shorter than 12 characters. Submit.
            - **Confirm a validation error.**
        - Enter a new password longer than 256 characters. Submit.
            - **Confirm a validation error.**
        - Enter a new password but a non-matching confirmation. Submit.
            - **Confirm a confirmation-mismatch error.**
        - Enter a valid, matching password. Submit.
            - **Confirm success.**
