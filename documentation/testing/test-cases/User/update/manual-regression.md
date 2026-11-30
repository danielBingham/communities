## [Update User](documentation/testing/test-cases/User/update/manual-regression.md)

Cases covering the user updating their profile, preferences,
notifications, Multifactor Authentication, security fields and privacy
settings, and resetting a forgotten password.

### [Smoke Test](documentation/testing/test-cases/User/update/smoke-test.md)

### Manual Regression

#### Pre-requisites

##### Profile

- [ ] User1 has registered and has a profile image set.
- [ ] A sample image that does not have a 1:1 aspect ratio is available to upload.

##### Preferences

- [ ] User1 has registered and has friends.
- [ ] A site admin has been created and can create Info and Announcement posts.

##### Notifications

- [ ] User1 has registered.
- [ ] User2 has registered.
- [ ] Email, desktop and mobile notification channels are all available to check.
- [ ] User1 and User2 are friends, and each has made a PUBLIC feed post.
- [ ] An email client (mailinator) is available for User1's address.
- [ ] User1 is logged in on the web, with Communities open in a browser that
      has allowed desktop notifications for the site.
- [ ] User1 has the iOS or Android app installed and is logged in, with push
      notifications allowed.

##### MFA

- [ ] User1 has been registered.
- [ ] An authenticator app is available to enrol.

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

##### Privacy

- [ ] User1 has registered.
- [ ] User2 has registered and is friends with User1.
    - [ ] User2 has set "Who can view friends?" to "Anyone".
    - [ ] User2 has set "Who can view mutual friends?" to "Anyone".
- [ ] User3 has registered and is friends with User2 and *not* friends with User1.
- [ ] User4 has registered is *not* friends with User1, User2, or User3.
- [ ] User5 has registered and is friends with User1 and User2.

##### Site admin

- [ ] User6 has registered and hasn't confirmed their email.
- [ ] User7 has registered and is logged in on a second browser.
- [ ] A site moderator and a site admin have been created.

##### Notices

- [ ] User8 has registered, accepted the Terms of Service, and hasn't
      dismissed the welcome notice.

#### Profile

Cases covering the user updating their profile.

- [ ] As a user, I can crop an uploaded profile image.
    - As User1:
        - Select "Edit Profile" from the User Menu.
        - Click Upload Image and choose a profile image that does not have a 1:1 aspect ratio.
            - **Confirm image successfully uploaded.**
        - Drag the crop box to an appropriate crop.  Submit the profile form.
            - **Confirm the image is cropped to the chosen crop box.**

- [ ] As a user, I can remove an uploaded profile image.
    - As User1:
        - Select "Edit Profile" from the User Menu.
        - Click "Remove Image" under your profile image.
            - **Confirm image removed from the form.**
        - Submit the form.
            - **Confirm image removed.**

- [ ] As a user, I can edit "About You".
    - As User1:
        - Select "Edit Profile" from the User Menu.
        - Make a change to the "About You" field.
        - Submit the form and navigate to your profile page.
            - **Confirm About You updated.**

- [ ] As a user, the update form doesn't commit updates until submitted.
    - As User1:
        - Select "Edit Profile" from the User Menu.
        - Change your profile picture.
        - Make a change to the "Name" field.
        - Make a change to the "About You" field.
        - In a separate tab, navigate to your profile page.
            - **Confirm changes do not show.**
        - Submit the form.
        - Refresh your separate tab.
            - **Confirm the changes do show.**

#### Preferences

Cases covering the user updating their feed and display preferences.

##### Info Posts

- [ ] As a user, I should not receive Info posts in my feed when they are turned off.
    - As User1:
        - Go to your feed.
            - **Confirm info posts are present in your feed.**
            - NOTE: If they are not, log into an admin user and create some info posts.
        - Navigate to User Menu -> Preferences.
        - Toggle Info posts to "off".
        - Return to your feed.
            - **Confirm info posts *are not* shown.**

- [ ] As a user, I should receive Info posts in my feed when they are turned on.
    - As User1:
        - Navigate to User Menu -> Preferences.
        - Toggle Info posts to "on".
        - Return to your feed.
            - **Confirm info posts *are* shown.**

##### Announcement Posts

- [ ] As a user, I can turn Announcement posts off.
    - As User1:
        - Go to your feed.
            - **Confirm announcement posts are present in your feed.**
            - NOTE: If they are not, log into an admin user and create some announcement posts.
        - Navigate to User Menu -> Preferences.
        - Toggle Announcement posts to "off".
        - Return to your feed.
            - **Confirm announcement posts *are not* shown.**

- [ ] As a user, I can turn Announcement posts back on.
    - As User1:
        - Navigate to User Menu -> Preferences.
        - Toggle Announcement posts to "on".
        - Return to your feed.
            - **Confirm Announcement posts *are* shown.**

##### Show Friends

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

- [ ] As a user, I should not receive Email notifications when All Notifications: Email is turned off.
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

- [ ] As a user, I should receive Email Notifications when All Notifications: Email is turned on.
    - As User1:
        - Navigate to User Menu -> Notifications, and turn on "Email" under
          All Notifications.
            - **Confirm "Email" is on for every notification on the page.**
    - As User2:
        - Comment on User1's post.
    - As User1:
        - **Confirm an email arrives for the comment.**

- [ ] As a user, I should not receive Email notifications when a specific notification is turned off, if All Notifications: Email is turned on.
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

- [ ] As a user, turning on a specific notification should turn All Notifications: Email back on when it is off.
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

###### Desktop

- [ ] As a user, I should not receive Desktop notifications when All Notifications: Desktop is turned off.
    - As User1:
        - Navigate to User Menu -> Notifications, and turn off "Desktop" under
          All Notifications.
            - **Confirm "Desktop" is off for every notification on the page.**
    - As User2:
        - Comment on User1's post.
        - Mention User1 in a comment on your own post.
    - As User1:
        - **Confirm both notifications appear in the notification menu.**
        - **Confirm no desktop notification appears for either.**

- [ ] As a user, I should receive Desktop notifications when All Notifications: Desktop is turned on.
    - As User1:
        - Navigate to User Menu -> Notifications, and turn on "Desktop" under
          All Notifications.
            - **Confirm "Desktop" is on for every notification on the page.**
    - As User2:
        - Comment on User1's post.
    - As User1:
        - **Confirm a desktop notification appears for the comment.**

- [ ] As a user, I should not receive a Desktop notification when All Notifications: Desktop is turned on, but a more specific Desktop notification is turned off.
    - As User1:
        - Navigate to User Menu -> Notifications. With "Desktop" on under All
          Notifications, turn off "Desktop" for "Comments on Subscribed Posts".
            - **Confirm "Desktop" under All Notifications is still on.**
    - As User2:
        - Comment on User1's post.
    - As User1:
        - **Confirm the comment notification appears in the notification menu, and no desktop notification appears.**
    - As User2:
        - Mention User1 in a comment on your own post.
    - As User1:
        - **Confirm a desktop notification appears for the mention.**

- [ ] As a user, turning on a more specific Desktop notification should turn All Notifications: Desktop back on.
    - As User1:
        - Navigate to User Menu -> Notifications, and turn off "Desktop" under
          All Notifications.
        - Turn on "Desktop" for "Mentions in Comments".
            - **Confirm "Desktop" under All Notifications shows on again.**
            - **Confirm "Desktop" is still off for "Comments on Subscribed Posts".**
    - As User2:
        - Mention User1 in a comment on your own post.
    - As User1:
        - **Confirm a desktop notification appears for the mention.**
    - As User2:
        - Comment on User1's post.
    - As User1:
        - **Confirm no desktop notification appears for the comment.**
        - Turn "Desktop" under All Notifications off and back on, so every
          notification sends desktop notifications again.

###### Mobile

- [ ] As a user, I should not receive mobile notifications when All Notifications: Mobile is turned off.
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

- [ ] As a user, I should receive mobile notifications when All Notifications: Mobile is turned on.
    - As User1:
        - Navigate to User Menu -> Notifications, and turn on "Mobile" under
          All Notifications.
            - **Confirm "Mobile" is on for every notification on the page.**
    - As User2:
        - Comment on User1's post.
    - As User1:
        - **Confirm a push notification arrives on the phone for the comment.**

- [ ] As a user, I should not receive a Mobile notification when All Notifications: Mobile is turned on, but a more specific Mobile notification is turned off.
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

- [ ] As a user, turning on a more specific Mobile notification should turn All Notifications: Mobile on.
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

All of the MFA setup cases require an authenticator app (or a generated TOPT
secret) and so cannot be covered by the Integration suite.

- [ ] As a user, I can set up MFA by manually entering the secret instead of scanning the QR code.
    - As User1:
        - Start MFA setup from the Security settings.
        - Copy the displayed secret (or use the copy button) and enter it manually into an authenticator app.
            - **Confirm the app generates codes for Communities with User1's email.**
        - Enter a valid code to confirm setup.
            - **Confirm setup succeeds and recovery codes are presented.**

- [ ] As a user, I can cancel MFA setup before confirming and remain without MFA.
    - As User1:
        - Start MFA setup and reach the QR/secret screen.
        - Click "Cancel Setup".
            - **Confirm MFA is left disabled.**
        - Log out and log back in.
            - **Confirm no MFA screen is shown.**

- [ ] As a user, if I refresh the page mid-setup I can safely restart setup.
    - As User1:
        - Start MFA setup and reach the QR/secret screen.
        - Refresh the browser.
            - **Confirm setup has reset (no stale secret) and MFA is disabled.**
        - Start setup again.
            - **Confirm a new QR/secret is generated and setup can be completed.**

- [ ] As a user, my MFA secret is only shown once, during setup.
    - As User1:
        - Complete MFA setup.
        - Navigate away and return to the MFA settings screen.
            - **Confirm the secret and QR code are not shown again.**
            - **Confirm only the enabled state and a disable option are shown.**

- [ ] As a user, my recovery codes are only shown once, during setup.
    - As User1:
        - Complete MFA setup so recovery codes are displayed.
        - Click "Complete Setup".
        - Navigate away and return to the MFA settings screen.
            - **Confirm the recovery codes are not shown again.**

- [ ] As a user, my recovery codes are not shown again if I refresh the recovery-codes screen.
    - As User1:
        - Complete MFA setup so recovery codes are displayed.
        - Refresh the browser while the codes are shown.
            - **Confirm the codes are not shown again and I am not left mid-setup.**

- [ ] As a user, disabling and re-enabling MFA invalidates my old authenticator entry and old recovery codes.
    - As User1:
        - With MFA enabled, disable MFA.
        - Re-enable MFA and complete setup with a newly scanned secret.
        - Log out and attempt to log in using a code from the *old* authenticator entry.
            - **Confirm the old code is rejected.**
        - Attempt to log in using one of the *old* recovery codes.
            - **Confirm the old recovery code is rejected.**
        - Log in using the new authenticator entry.
            - **Confirm success.**

- [ ] As a user with MFA enabled, I should be able to disable MFA.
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

##### Change Password

- [ ] As a user with MFA enabled, changing my password does not bypass MFA on my next login.
    - As User1:
        - Change the password while logged in.
        - Log out and log in with the new password.
            - **Confirm the MFA screen is shown and a valid TOPT token is required.**

#### Reset Password

Cases covering resetting a forgotten password.

All of the reset password cases require access to an email inbox, so none of
them can be covered by the Integration suite.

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

#### Privacy

Cases covering the user updating their feed and display preferences.

- [ ] As a user, I can turn "Who can see your mutual friends?" to "Friends" to show mutual friends to my friends.
    - As User1:
        - Navigate to User Menu -> Preferences.
        - Set "Who can see your mutual friends?" to "Friends".
    - As User2:
        - Navigate to User1's profile page.
            - **Confirm mutual friends are shown.**
    - As User3:
        - Navigate to User1's profile page.
            - **Confirm mutual friends are NOT shown.**
    - As User4:
        - Navigate to User1's profile page.
            - **Confirm mutual friends are NOT shown.**
    - As User5:
        - Navigate to User1's profile page.
            - **Confirm mutual friends are shown.**

- [ ] As a user, I can turn "Who can see your mutual friends?" to "Friends of Friends" to show my mutual friends to friends of my friends.
    - As User1:
        - Navigate to User Menu -> Preferences.
        - Set "Who can see your mutual friends?" to "Friends of Friends".
    - As User2:
        - Navigate to User1's profile page.
            - **Confirm mutual friends are shown.**
    - As User3:
        - Navigate to User1's profile page.
            - **Confirm mutual friends are shown.**
    - As User4:
        - Navigate to User1's profile page.
            - **Confirm mutual friends are NOT shown.**
    - As User5:
        - Navigate to User1's profile page.
            - **Confirm mutual friends are shown.**

- [ ] As a user, I can turn "Who can see your mutual friends?" to "Anyone" to show my mutual friends.
    - As User1:
        - Navigate to User Menu -> Preferences.
        - Set "Who can see your mutual friends?" to "Anyone".
    - As User2:
        - Navigate to User1's profile page.
            - **Confirm mutual friends are shown.**
    - As User3:
        - Navigate to User1's profile page.
            - **Confirm mutual friends are shown.**
    - As User4:
        - Navigate to User1's profile page.
            - **Confirm mutual friends are NOT shown.**
    - As User5:
        - Navigate to User1's profile page.
            - **Confirm mutual friends are shown.**

#### Site admin

Cases covering a site admin changing another user's account status from the
admin user list.

- [ ] As a site admin, I can confirm a user who hasn't confirmed their email.
    - As the site admin:
        - Go to Admin, click "Users", and open the menu on User6's row.
            - **Confirm it offers "Confirm" and "Delete", and not "Ban" or "Unban".**
        - Click "Confirm".
            - **Confirm User6's status shows as confirmed.**
    - As User6:
        - Log in.
            - **Confirm you aren't asked to confirm your email.**

- [ ] As a site admin, banning a user logs them out everywhere and stops them logging in.
    - As the site admin:
        - Open the menu on User7's row and click "Ban".
            - **Confirm User7's status shows as banned.**
    - As User7, in the second browser:
        - Open any page, or take any action.
            - **Confirm the app logs you out.**
        - Log in.
            - **Confirm the log in fails with "Authentication failed."**

- [ ] As a site admin, unbanning a user lets them log in again.
    - As the site admin:
        - Open the menu on User7's row.
            - **Confirm it offers "Unban" and "Delete".**
        - Click "Unban".
            - **Confirm User7's status shows as confirmed.**
    - As User7:
        - Log in.
            - **Confirm you're logged in.**

- [ ] As a site moderator, I can't change another user's account status.
    - As the site moderator:
        - Go to `/admin/user/` followed by User7's id.
            - **Confirm there's no way to ban, unban, confirm or delete User7.**

#### Notices

- [ ] As a user, dismissing the welcome notice is remembered.
    - As User8:
        - Log in.
            - **Confirm the "Welcome to Communities" notice shows.**
        - Click "Get Started".
        - Reload the page.
            - **Confirm the welcome notice doesn't show.**
        - Log out, and log in again from another browser.
            - **Confirm the welcome notice doesn't show.**
