## [Query User](documentation/testing/test-cases/User/query/manual-regression.md)

Cases covering searching for and browsing lists of users.

### [Smoke Test](documentation/testing/test-cases/User/query/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created.
- [ ] User3 has been created and is friends with User1.
- [ ] User1 has made a PUBLIC feed post.
- [ ] User4 has been created, commented on User1's PUBLIC post, and then
      blocked User1.
- [ ] User3 has made a PRIVATE feed post.
- [ ] User6 has been created and is friends with User1, but not with User3.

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

#### Mention suggestions

- [ ] As a user, mention suggestions in a new post offer only my friends.
    - As User1:
        - Start a post and type "@" followed by the start of User3's name.
            - **Confirm User3 is suggested.**
        - Type "@" followed by the start of User2's name.
            - **Confirm User2 isn't suggested, since you aren't friends.**

- [ ] As a user, mention suggestions never offer someone on the other side of a block.
    - As User1:
        - Comment on your PUBLIC post and type "@" followed by the start of User4's name.
            - **Confirm User4 isn't suggested, although they commented on the post.**

- [ ] As a user, mention suggestions in a comment only offer people who can see the post.
    - NOTE: This case covers a current bug.
    - As User1:
        - Comment on User3's PRIVATE post and type "@" followed by the start of User3's name.
            - **Confirm User3 is suggested.**
        - Type "@" followed by the start of User6's name.
            - **Confirm User6 isn't suggested, since they can't see the post.**
