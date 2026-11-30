## [Update Group](documentation/testing/test-cases/Group/update/manual-regression.md)

Cases covering group updates.

### [Smoke Test](documentation/testing/test-cases/Group/update/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] A Public Group, Public Group, has been created with User1 as admin.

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
