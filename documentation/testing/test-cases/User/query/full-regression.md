## [Query User](documentation/testing/test-cases/User/query/full-regression.md)

Cases covering searching for and browsing lists of users.

### [Manual Regression](documentation/testing/test-cases/User/query/manual-regression.md)

### Full Regression

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created.
- [ ] User3 has been created, is friends with User1, and has blocked User2.
- [ ] User4 has been created and has not yet confirmed their email.
- [ ] User5 has been created and has been banned by a site moderator.
- [ ] User6 has been created and has had their profile rejected by a site moderator.
- [ ] A user has been invited but has never registered.
- [ ] A site moderator has been created.
- [ ] A site admin has been created.

#### Cases

- [ ] As a user, the user list is self-consistent and de-duplicated across pages. (covered: integration)
    - As User1:
        - Go to the Find Users page and page through the whole list.
            - **Confirm no user appears twice across the pages.**
            - **Confirm each entry matches what is shown on that user's profile page.**

- [ ] As an unauthenticated visitor, I cannot browse the user list. (covered: integration)
    - As unauthenticated user:
        - Attempt to load the Find Users page.
            - **Confirm the request is refused.**

- [ ] As an unconfirmed user, my view of the user list is restricted. (covered: integration)
    - As User4 (unconfirmed):
        - Go to the Find Users page.
            - **Confirm the list matches what User4 is permitted to see.**

- [ ] As a blocked user, I do not see the user who blocked me in the list. (covered: integration)
    - As User2 (blocked by User3):
        - Go to the Find Users page and search for User3.
            - **Confirm User3 is *not* present in the results.**
    - As User3 (the blocker):
        - Go to the Find Users page and search for User2.
            - **Confirm User2 *is* present in the results.**

- [ ] As a user, users with a non-standard account status are excluded from the list. (covered: integration)
    - As User1:
        - Go to the Find Users page and search for User5 (banned).
            - **Confirm User5 is *not* present in the results.**
        - Search for a user who has only been invited and has never registered.
            - **Confirm the invited user is *not* present in the results.**

- [ ] As a user, site-moderated profiles are excluded from the list. (covered: integration)
    - As User1:
        - Go to the Find Users page and search for User6 (profile rejected).
            - **Confirm User6 is *not* present in the results.**
    - As a site moderator:
        - Go to the Find Users page and search for User6.
            - **Confirm User6 *is* present in the results.**

#### The admin user list

- [ ] As a site admin, I can see every user with their account status.
    - As the site admin:
        - Go to Admin and click "Users".
            - **Confirm the list shows each user's ID, name, username, email, status, role, when they were last active, last login attempt and join date.**
            - **Confirm the list starts with the users who were active most recently, you among them, and ends with any users who have never been active.**
            - **Confirm User4 shows as unconfirmed, User5 as banned, and the invited user as invited.**
            - **Confirm User6, whose profile was rejected, is listed.**
        - Search for User1 by name, then by their exact username, then by email.
            - **Confirm User1 is found each time.**
        - Click User1's ID.
            - **Confirm User1's admin page opens, with their profile and "Posts" and "Comments" tabs.**

### [Permissions](documentation/testing/test-cases/User/query/permissions.md)
