## [Query UserRelationship](documentation/testing/test-cases/UserRelationship/query/manual-regression.md)

Cases covering the relationship list.

### [Smoke Test](documentation/testing/test-cases/UserRelationship/query/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] User1 has been created and has friends.
- [ ] User2 has been created and is friends with User1.
- [ ] User3 has been created and isn't friends with User1.

#### Cases

- [ ] As a user, setting "Who can see your friends?" to "Just You" hides my Friends tab from everyone else.
    - As User1:
        - Go to your account's Privacy settings and set "Who can see your friends?" to "Just You".
        - Open the Friends tab on your profile.
            - **Confirm your friends are listed.**
    - As User2:
        - Open the Friends tab on User1's profile.
            - **Confirm it says "You don't have permission to view their friends."**
    - As User1:
        - Set "Who can see your friends?" to "Anyone".

- [ ] As a user, someone's Friends tab shows only their confirmed friends.
    - As User3:
        - Send User1 a friend request.
    - As User2:
        - Open the Friends tab on User1's profile.
            - **Confirm User3 isn't listed.**
