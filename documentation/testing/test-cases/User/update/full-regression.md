## [Update User](documentation/testing/test-cases/User/update/full-regression.md)

Cases covering the user updating their profile, preferences,
notifications, Multifactor Authentication, security fields and privacy
settings, and resetting a forgotten password.

### [Manual Regression](documentation/testing/test-cases/User/update/manual-regression.md)

### Full Regression

#### Pre-requisites

##### Profile

- [ ] User1 has registered and has a profile image set.
- [ ] A sample image that does not have a 1:1 aspect ratio is available to upload.

##### Preferences

- [ ] User1 has registered.
- [ ] A site admin has been created, and has made an Info post and an
      Announcement post.

##### Notifications

- [ ] User1 and User2 have registered, are friends, and each has made a
      PUBLIC feed post.
- [ ] User1 is logged in on the web, with Communities open in a browser that
      has allowed desktop notifications for the site.

##### MFA

- [ ] User1 and User2 have been registered.
- [ ] An authenticator app is available to enrol.

##### Security

- [ ] User1 has registered and has Multifactor Authentication enabled.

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

##### Username

- [ ] User1 has registered.
- [ ] A site admin has been created.

##### Moderation

- [ ] The `feat-408-flag-profiles-and-groups` feature is enabled.
- [ ] User1 and User2 have registered.
- [ ] A site moderator has been created.

#### Profile

Cases covering the user updating their profile.

- [ ] As a user, I can crop an uploaded profile image. (covered: e2e)
    - As User1:
        - Select "Edit Profile" from the User Menu.
        - Click Upload Image and choose a profile image that does not have a 1:1 aspect ratio.
            - **Confirm image successfully uploaded.**
        - Drag the crop box to an appropriate crop.  Submit the profile form.
            - **Confirm the image is cropped to the chosen crop box.**

- [ ] As a user, I can't save a profile image until it has finished uploading and processing. (partially covered: integration)
    - The requests through the API are covered, but not the form.
    - As User1:
        - Select "Edit Profile" from the User Menu, slow down your network
          connection, and upload a profile image.
            - **Confirm the form can't be submitted until the image is shown.**
    - As User1, through the API:
        - Create a file, and request to set it as your profile image before
          uploading to it, and while what you uploaded is processing.
            - **Confirm each request is refused with a 400.**
        - Request it again once the file is ready.
            - **Confirm it's your profile image.**

- [ ] As a user, I can edit my profile and keep its image. (covered: e2e)
    - As User1:
        - Select "Edit Profile" from the User Menu.
        - Change "About You", leave the image as it is, and submit the form.
            - **Confirm About You updated, and the profile still shows its image.**

- [ ] As a user, I can remove an uploaded profile image. (covered: e2e)
    - As User1:
        - Select "Edit Profile" from the User Menu.
        - Click "Remove Image" under your profile image.
            - **Confirm image removed from the form.**
        - Submit the form.
            - **Confirm image removed.**

- [ ] As a user, I can edit "About You". (covered: e2e)
    - As User1:
        - Select "Edit Profile" from the User Menu.
        - Make a change to the "About You" field.
        - Submit the form and navigate to your profile page.
            - **Confirm About You updated.**

- [ ] As a user, the update form doesn't commit updates until submitted. (covered: e2e)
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

- [ ] As a user, I should not receive Info posts in my feed when they are turned off. (covered: e2e)
    - As User1:
        - Go to your feed.
            - **Confirm info posts are present in your feed.**
            - NOTE: If they are not, log into an admin user and create some info posts.
        - Navigate to User Menu -> Preferences.
        - Toggle Info posts to "off".
        - Return to your feed.
            - **Confirm info posts *are not* shown.**

- [ ] As a user, I should receive Info posts in my feed when they are turned on. (covered: e2e)
    - As User1:
        - Navigate to User Menu -> Preferences.
        - Toggle Info posts to "on".
        - Return to your feed.
            - **Confirm info posts *are* shown.**

##### Announcement Posts

- [ ] As a user, I can turn Announcement posts off. (covered: e2e)
    - As User1:
        - Go to your feed.
            - **Confirm announcement posts are present in your feed.**
            - NOTE: If they are not, log into an admin user and create some announcement posts.
        - Navigate to User Menu -> Preferences.
        - Toggle Announcement posts to "off".
        - Return to your feed.
            - **Confirm announcement posts *are not* shown.**

- [ ] As a user, I can turn Announcement posts back on. (covered: e2e)
    - As User1:
        - Navigate to User Menu -> Preferences.
        - Toggle Announcement posts to "on".
        - Return to your feed.
            - **Confirm Announcement posts *are* shown.**

#### Notifications

Cases covering the user updating their profile to toggle Notifications.

##### All Notifications

###### Desktop

- [ ] As a user, I should not receive Desktop notifications when All Notifications: Desktop is turned off. (covered: e2e)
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

- [ ] As a user, I should receive Desktop notifications when All Notifications: Desktop is turned on. (covered: e2e)
    - As User1:
        - Navigate to User Menu -> Notifications, and turn on "Desktop" under
          All Notifications.
            - **Confirm "Desktop" is on for every notification on the page.**
    - As User2:
        - Comment on User1's post.
    - As User1:
        - **Confirm a desktop notification appears for the comment.**

- [ ] As a user, I should not receive a Desktop notification when All Notifications: Desktop is turned on, but a more specific Desktop notification is turned off. (covered: e2e)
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

- [ ] As a user, turning on a more specific Desktop notification should turn All Notifications: Desktop back on. (covered: e2e)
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

- [ ] As a user, I can set up MFA by manually entering the secret instead of scanning the QR code. (covered: e2e)
    - As User1:
        - Start MFA setup from the Security settings.
        - Copy the displayed secret (or use the copy button) and enter it manually into an authenticator app.
            - **Confirm the app generates codes for Communities with User1's email.**
        - Enter a valid code to confirm setup.
            - **Confirm setup succeeds and recovery codes are presented.**

- [ ] As a user, I still get notifications as they happen after setting up MFA, without reloading. (covered: e2e)
    - As User1:
        - Complete MFA setup, and stay on the page.
    - As User2:
        - Do something that notifies User1, such as sending them a friend request.
    - As User1:
        - **Confirm the notification arrives without reloading the page.**

- [ ] As a user, I can cancel MFA setup before confirming and remain without MFA. (covered: e2e)
    - As User1:
        - Start MFA setup and reach the QR/secret screen.
        - Click "Cancel Setup".
            - **Confirm MFA is left disabled.**
        - Log out and log back in.
            - **Confirm no MFA screen is shown.**

- [ ] As a user, if I refresh the page mid-setup I can safely restart setup. (covered: e2e)
    - As User1:
        - Start MFA setup and reach the QR/secret screen.
        - Refresh the browser.
            - **Confirm setup has reset (no stale secret) and MFA is disabled.**
        - Start setup again.
            - **Confirm a new QR/secret is generated and setup can be completed.**

- [ ] As a user, my MFA secret is only shown once, during setup. (covered: e2e)
    - As User1:
        - Complete MFA setup.
        - Navigate away and return to the MFA settings screen.
            - **Confirm the secret and QR code are not shown again.**
            - **Confirm only the enabled state and a disable option are shown.**

- [ ] As a user, my recovery codes are only shown once, during setup. (covered: e2e)
    - As User1:
        - Complete MFA setup so recovery codes are displayed.
        - Click "Complete Setup".
        - Navigate away and return to the MFA settings screen.
            - **Confirm the recovery codes are not shown again.**

- [ ] As a user, my recovery codes are not shown again if I refresh the recovery-codes screen. (covered: e2e)
    - As User1:
        - Complete MFA setup so recovery codes are displayed.
        - Refresh the browser while the codes are shown.
            - **Confirm the codes are not shown again and I am not left mid-setup.**

- [ ] As a user, disabling and re-enabling MFA invalidates my old authenticator entry and old recovery codes. (covered: e2e)
    - As User1:
        - With MFA enabled, disable MFA.
        - Re-enable MFA and complete setup with a newly scanned secret.
        - Log out and attempt to log in using a code from the *old* authenticator entry.
            - **Confirm the old code is rejected.**
        - Attempt to log in using one of the *old* recovery codes.
            - **Confirm the old recovery code is rejected.**
        - Log in using the new authenticator entry.
            - **Confirm success.**

#### Security

Cases covering the user updating their security fields.

##### Change Password

- [ ] As a user with MFA enabled, changing my password does not bypass MFA on my next login. (covered: e2e)
    - As User1:
        - Change the password while logged in.
        - Log out and log in with the new password.
            - **Confirm the MFA screen is shown and a valid TOPT token is required.**

##### Reset Password

- [ ] As a user who's logged in, asking for a password reset takes me to where I can change my password. (covered: e2e)
    - As User1:
        - Go to `/reset-password-request`.
            - **Confirm the app takes you to the Change Password form.**
            - **Confirm the form says how to reset a password you've forgotten.**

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

- [ ] As a user, I can turn "Who can see your mutual friends?" to "Friends" to show mutual friends to my friends. (covered: e2e)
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

- [ ] As a user, I can turn "Who can see your mutual friends?" to "Friends of Friends" to show my mutual friends to friends of my friends. (covered: e2e)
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

- [ ] As a user, I can turn "Who can see your mutual friends?" to "Anyone" to show my mutual friends. (covered: e2e)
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

- [ ] As a site admin, I can confirm a user who hasn't confirmed their email. (covered: e2e)
    - As the site admin:
        - Go to Admin, click "Users", and open the menu on User6's row.
            - **Confirm it offers "Confirm" and "Delete", and not "Ban" or "Unban".**
        - Click "Confirm".
            - **Confirm User6's status shows as confirmed.**
    - As User6:
        - Log in.
            - **Confirm you aren't asked to confirm your email.**

- [ ] As a site admin, banning a user logs them out everywhere and stops them logging in. (covered: e2e)
    - As the site admin:
        - Open the menu on User7's row and click "Ban".
            - **Confirm User7's status shows as banned.**
    - As User7, in the second browser:
        - Open any page, or take any action.
            - **Confirm the app logs you out.**
        - Log in.
            - **Confirm the log in fails with "Login failed."**

- [ ] As a site admin, unbanning a user lets them log in again. (covered: e2e)
    - As the site admin:
        - Open the menu on User7's row.
            - **Confirm it offers "Unban" and "Delete".**
        - Click "Unban".
            - **Confirm User7's status shows as confirmed.**
    - As User7:
        - Log in.
            - **Confirm you're logged in.**

- [ ] As a site moderator, I can't change another user's account status. (covered: e2e)
    - As the site moderator:
        - Go to `/admin/user/` followed by User7's id.
            - **Confirm there's no way to ban, unban, confirm or delete User7.**

#### Notices

- [ ] As a user, dismissing the welcome notice is remembered. (covered: e2e)
    - As User8:
        - Log in.
            - **Confirm the "Welcome to Communities" notice shows.**
        - Click "Get Started".
        - Reload the page.
            - **Confirm the welcome notice doesn't show.**
        - Log out, and log in again from another browser.
            - **Confirm the welcome notice doesn't show.**

#### Moderation

Cases covering the user updating a profile that's been flagged for site
moderators.

- [ ] As a user, I can flag a profile moderators approved once it's been edited. (covered: integration)
    - As User2:
        - Go to User1's profile, open "More" and flag it for site moderators.
    - As the site moderator:
        - Approve the profile.
    - As User1:
        - Select "Edit Profile" from the User Menu, change your name, and submit.
    - As User2:
        - Reload User1's profile, and open "More".
            - **Confirm it no longer says "Approved", and offers the flag again.**
        - Flag the profile.
            - **Confirm the flag is accepted.**
    - Do the same, changing "About You", and adding, replacing and removing the
      profile image.
        - **Confirm the profile can be flagged again after each.**

- [ ] As a user, my profile stays approved when I haven't changed what's on it. (covered: integration)
    - As User2:
        - Flag User1's profile for site moderators.
    - As the site moderator:
        - Approve the profile.
    - As User1:
        - Change a setting in each of User Menu -> Preferences and User Menu ->
          Notifications.
        - Select "Edit Profile" from the User Menu, and submit it without a
          change.
    - As User2:
        - Reload User1's profile, and open "More".
            - **Confirm it still says "Approved".**

- [ ] As a user, editing my profile doesn't clear a flag on it, or bring it back once it's removed. (covered: integration)
    - As User2:
        - Flag User1's profile for site moderators.
    - As User1:
        - Edit your profile.
    - As the site moderator:
        - **Confirm the profile is still in the moderation queue.**
        - Reject the profile.
    - As User1:
        - Request to edit your profile.
    - As User2:
        - Go to User1's profile.
            - **Confirm it still shows as removed.**

#### Username

- [ ] As a user, I can never change my username. (covered: integration)
    - As User1:
        - Request to change your username, both with and without
          reauthenticating with your password.
            - **Confirm each request is refused, and your username is unchanged.**
    - As a site admin:
        - Request to change User1's username.
            - **Confirm the request is refused, and User1's username is unchanged.**

### [Permissions](documentation/testing/test-cases/User/update/permissions.md)
