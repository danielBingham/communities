## [Update Feature](documentation/testing/test-cases/Feature/update/smoke-test.md)

Cases covering feature flags and the admin Features page, where site admins
move a flag through its lifecycle. See
[Add a Feature Flag](documentation/how-to/add-a-feature-flag.md) for what
each step runs.

The `example` flag is registered in the code but isn't in a new database, so
it's safe to move through its lifecycle on a local or staging environment.

### Smoke Test

#### Pre-requisites

- [ ] User1 has been created.
- [ ] A site admin has been created.
- [ ] The `example` flag has been inserted, with the status "created".

#### Cases

- [ ] As a site admin, I can take a flag through its lifecycle.
    - As the site admin:
        - Go to Admin, open "More" and click "Features".
        - Click "Initialize" on the `example` flag.
            - **Confirm its status becomes "initialized".**
        - Click "Migrate".
            - **Confirm its status becomes "migrated".**
        - Click "Enable".
            - **Confirm its status becomes "enabled".**
        - Click "Disable".
            - **Confirm its status becomes "disabled".**
        - Click "Enable", and then "Disable" again.
            - **Confirm its status becomes "enabled", and then "disabled".**
        - Click "Rollback".
            - **Confirm its status becomes "rolled-back".**
        - Click "Uninitialize".
            - **Confirm its status becomes "uninitialized".**

- [ ] As a site admin, disabling a flag hides its feature, and enabling it brings the feature back.
    - As the site admin:
        - Click "Disable" on the `video-uploads` flag.
    - As User1:
        - Reload the app and start a post.
            - **Confirm there's no "Add Video" control.**
    - As the site admin:
        - Click "Enable" on the `video-uploads` flag.
    - As User1:
        - Reload the app and start a post.
            - **Confirm the "Add Video" control is back.**
