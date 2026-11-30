## [Update Group](documentation/testing/test-cases/Group/update/manual-regression.md)

Cases covering group updates.

### [Smoke Test](documentation/testing/test-cases/Group/update/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] A Public Group, Public Group, has been created with User1 as admin.
- [ ] User2 and User3 have been created and are members of Public Group.

#### Cases

- [ ] As a group admin, the group settings form doesn't commit until submitted.
    - As User1:
        - Go to Public Group -> Settings and change the title and description.
        - In a separate tab, load the group page.
            - **Confirm the changes do not show.**
        - Submit the form and refresh the separate tab.
            - **Confirm the changes do show.**

- [ ] As a group admin, I cannot change a group's URL or visibility after creation.
    - As User1:
        - Go to Public Group -> Settings.
            - **Confirm the URL field is not editable.**
            - **Confirm the Visibility control is not editable.**

- [ ] As a group admin, renaming the group notifies its members.
    - As User1:
        - Go to Public Group -> Settings, change the title to "Renamed Group" and submit.
    - As User2:
        - **Confirm a notification is received that an admin changed the title of group Public Group to Renamed Group.**
        - Open the notification.
            - **Confirm it opens the group.**
    - As User1:
        - **Confirm you aren't notified of your own change.**

- [ ] As a group admin, changing Posting Permissions takes effect right away.
    - As User1:
        - Go to the group's Settings, set Posting Permissions to 'Requires Approval' and submit.
    - As User3:
        - Post in the group.
            - **Confirm the post is held pending approval.**
    - As User1:
        - Set Posting Permissions back to 'Anyone' and submit.
    - As User3:
        - Post in the group again.
            - **Confirm the post is published straight away.**
