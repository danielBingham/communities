## [Update User](documentation/testing/test-cases/User/update/smoke-test.md)

Cases covering the user updating their profile, preferences,
notifications, Multifactor Authentication, security fields and privacy
settings, and resetting a forgotten password.

### Smoke Test

#### Pre-requisites

##### Profile

- [ ] User1 has registered.
- [ ] Sample images are available to upload.

##### Preferences

None.

No preference cases are critical enough for the Smoke Test.  All cases are
defined in the Manual Regression section below.

##### Notifications

- [ ] User1 has registered.
- [ ] User2 has registered.
- [ ] Email, desktop and mobile notification channels are all available to check.

##### MFA

- [ ] User1 has been registered.
- [ ] An authenticator app is available to enrol.

##### Security

- [ ] User1 has registered.
- [ ] An email client (mailinator) is available for User1's addresses.
- [ ] A second browser or profile (Browser B) is available for the
      multi-session case.

##### Reset Password

- [ ] User1 has been registered.
- [ ] User1 has Multifactor Authentication enabled, with an authenticator app
      enrolled and their recovery codes saved.
- [ ] An email client (mailinator) is available for User1's address.

##### Privacy

- [ ] User1 has registered.
- [ ] User2 has registered and is friends with User1.
    - [ ] User2 has set "Who can view friends?" to "Anyone".
    - [ ] User2 has set "Who can view mutual friends?" to "Anyone".
- [ ] User3 has registered and is friends with User2 and *not* friends with User1.
- [ ] User4 has registered is *not* friends with User1, User2, or User3.
- [ ] User5 has registered and is friends with User1 and User2.

#### Profile

Cases covering the user updating their profile.

- [ ] As a user, I can upload a profile image. (covered: e2e)
    - As User1:
        - Select "Edit Profile" from the User Menu.
        - Click Upload Image and choose a profile image. Submit.
            - **Confirm image successfully uploaded.**

- [ ] As a user, I can edit my "Name". (covered: e2e)
    - As User1:
        - Select "Edit Profile" from the User Menu.
        - Make a change to the "Name" field.
        - Submit the form.
            - **Confirm name updated.**

#### Notifications

Cases covering the user updating their profile to toggle Notifications.

- [ ] As a user, I should not receive any notifications when All Notifications are Silenced. (partially covered: e2e)
    - NOTE: The end-to-end test checks that nothing reaches the app or
      shows as a desktop notification. Email and mobile notifications need a
      person.
    - As User1:
        - Navigate to User Menu -> Notifications and silence All Notifications.
    - As User2:
        - Send User1 a friend request, then post and mention User1.
    - As User1:
        - Check your email, desktop and mobile notifications.
            - **Confirm no notification of any kind is received.**

#### MFA

Cases cover Multifactor Authentication (MFA) setup.

- [ ] As a user, I can enable multifactor authentication. (partially covered: e2e)
    - NOTE: The end-to-end test makes its codes from the secret the page
      shows, as an authenticator app would. Whether the QR code gives an app
      the right site and email, and the email about the change, need a
      person.
    - As User1:
        - Select "Multifactor Authentication" from the UserMenu.
        - Click "Setup Multifactor Authentication"
        - Use an authentication app to follow the QR code.
            - **Confirm app loads an authentication site with correct values for Site (Communities) and email (User1's email).**
        - Enter an invalid 6 digit code.
            - **Confirm error.**
        - Enter the 6 digit code from the authentication app to confirm setup.
            - **Confirm setup confirmed and recovery codes presented.**
            - **Confirm email notifying of MFA change.**
        - Save the backup codes somewhere accessible.

- [ ] As a user, my MFA secret and recovery codes do not leak in application responses after setup. (covered: e2e)
    - As User1:
        - With browser developer tools open (Network tab), complete MFA setup and continue using the app.
            - **Confirm the secret only appears in the response to the setup (pending) request.**
            - **Confirm the recovery codes only appear in the response that confirms setup.**
        - Reload the app and inspect the authenticated user object and subsequent responses.
            - **Confirm neither the secret nor the recovery codes appear in any later response.**

#### Security

Cases covering the user updating their security fields.

##### Change Email

- [ ] As a user, I can update my email and am required to confirm new email. (partially covered: e2e)
    - NOTE: The end-to-end test checks the app is limited to the "Confirm
      your email" screen. The rest needs the confirmation email.
    - As User1:
        - Select "Change Email" from the User Menu.
        - Enter a new email and your current password.
        - Submit.
            - **Confirm you are limited to the "Confirm your email" screen.**
        - Open your email client (mailinator) to the new email.
            - **Confirm email is present.**
        - Click "Resend Confirmation".
            - **Confirm second email arrives.**
        - Click the confirmation link in the email.
            - **Confirm email is updated and access to the platform restored.**
        - Log out.
        - Log in using the new email.
            - **Confirm login successful.**

##### Change Password

- [ ] As a user, I can change my password. (covered: e2e)
    - As User1:
        - Select "Change Password" from the User Menu.
        - Enter a new password.
        - Enter a different password in the "Confirm Password" field.
            - **Confirm validation error.**
        - Enter the correct new password in the "Confirm Password" field.
        - Enter an incorrect old password in the "Old Password" field. Submit the form.
            - **Confirm submission fails.**
        - Enter the correct old password in the "Old Password" field. Submit the form.
            - **Confirm form submits successfully and reports success.**
        - Log out.
        - Attempt to log in using old password.
            - **Confirm login fails.**
        - Log in using the new password.
            - **Confirm log in is successful.**

- [ ] As a logged-in user, changing my password logs out my other sessions but keeps the current one. (partially covered: e2e)
    - NOTE: The end-to-end test checks both sessions. The email about the
      change needs a person.
    - As User1:
        - Log in on Browser A and, separately, on Browser B.
        - On Browser A, change the password from the Security settings.
            - **Confirm Browser A stays logged in.**
            - **Confirm a password change notification email is received.**
        - Return to Browser B and attempt to navigate or post.
            - **Confirm Browser B's session is no longer authenticated.**

#### Reset Password

Cases covering resetting a forgotten password.

- [ ] As a user, I can request a password reset.
    - As User1:
        - Log out and click "Forgot password?"
        - Enter User1's email.
            - **Confirm reset email arrives.**
        - Click reset link.
            - **Confirm presented with Reset Password form.**
        - Enter a new password.
            - **Confirm success message shows and redirect to login form.**
            - **Confirm email notification of password change received.**
        - Log in with new password.
            - **Confirm success.**

- [ ] As a user who just reset password, I shouldn't be able to log in with my old password.
    - As User1:
        - Log out.
        - Attempt to log in with old password.
            - **Confirm failure.**
        - Attempt to log in with the new password.
            - **Confirm success.**

- [ ] As a user, requesting a reset for an unknown email doesn't reveal whether an account exists. (partially covered: e2e)
    - NOTE: The end-to-end test checks the message is the same for both.
      That no email arrives needs a person.
    - As unauthenticated user:
        - Click "Forgot password?" and enter an email not associated with any account.
            - **Confirm the same success/confirmation message is shown as for a known email.**
            - **Confirm no reset email is received at that address.**

#### Privacy

Cases covering the user updating their feed and display preferences.

- [ ] As a user, I can turn "Who can see your friends?" to "Just Me" to hide my friends list. (covered: e2e)
    - As User1:
        - Navigate to User Menu -> Preferences.
        - Set "Who can see your friends?" to "Just You".
    - As User2:
        - Navigate to User1's profile page.
            - **Confirm User1's friends list is NOT shown.**
    - As User3:
        - Navigate to User1's profile page.
            - **Confirm User1's friends list is NOT shown.**
    - As User4:
        - Navigate to User1's profile page.
            - **Confirm User1's friends list is NOT shown.**
    - As User5:
        - Navigate to User1's profile page.
            - **Confirm User1's friends list is NOT shown.**

- [ ] As a user, I can turn "Who can see your mutual friends?" to "Just me" to hide my mutual friends. (covered: e2e)
    - As User1:
        - Navigate to User Menu -> Preferences.
        - Set "Who can see your mutual friends?" to "Just Me".
    - As User2:
        - Navigate to User1's profile page.
            - **Confirm mutual friends are NOT shown.**
    - As User3:
        - Navigate to User1's profile page.
            - **Confirm mutual friends are NOT shown.**
    - As User4:
        - Navigate to User1's profile page.
            - **Confirm mutual friends are NOT shown.**
    - As User5:
        - Navigate to User1's profile page.
            - **Confirm mutual friends are NOT shown.**
