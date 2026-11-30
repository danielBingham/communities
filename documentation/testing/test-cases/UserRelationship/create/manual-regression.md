## [Create UserRelationship](documentation/testing/test-cases/UserRelationship/create/manual-regression.md)

Cases covering sending friend requests and blocking users.

### [Smoke Test](documentation/testing/test-cases/UserRelationship/create/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created.
- [ ] User1 and User2 are not friends.
- [ ] Two browser sessions are available, one logged in as each user.
- [ ] User3 has been created and is friends with User1.
- [ ] User4 has been created, is friends with User3, and isn't friends with
      User1.
- [ ] User1 has set "Who can see your mutual friends?" to "Anyone".
- [ ] User5 and User6 have been created and aren't friends with User1.

#### Cases

- [ ] As two users, we can simultaneously add each other and the request is auto-approved.
    - As User1 and User2 together:
        - With two browser windows open, one as User1 and one as User2, send
          each other simultaneous friend requests.
            - **Confirm relationship confirmed.**

#### Friend requests

- [ ] As a user, the Requests page shows the friend requests I've sent and received.
    - As User1:
        - Send User5 a friend request.
    - As User6:
        - Send User1 a friend request.
    - As User1:
        - Go to Friends and open "Requests".
            - **Confirm User5 is listed with a "Cancel" button.**
            - **Confirm User6 is listed with "Accept" and "Reject" buttons.**

#### Blocking

- [ ] As a user, I can block someone from their profile, after confirming.
    - As User1:
        - Go to User5's profile and click "Block".
            - **Confirm the app asks whether you're sure you want to block User5, and explains that they won't be able to see or interact with your posts.**
        - Click "Cancel".
            - **Confirm the profile still offers "Block".**
        - Click "Block", then "Yes".
            - **Confirm the profile now offers "Unblock" instead of "Block".**
    - As User5:
        - Go to User1's profile.
            - **Confirm User1's profile isn't found.**

- [ ] As a user, blocking someone who sent me a friend request replaces the request.
    - As User6:
        - Send User1 a friend request, if one isn't already pending.
    - As User1:
        - Go to User6's profile, click "Block", then "Yes".
        - Go to Friends and open "Requests".
            - **Confirm User6's request is no longer listed.**
    - As User6:
        - Go to Friends and open "Requests".
            - **Confirm the request to User1 is no longer listed.**

- [ ] As a user, blocking a friend removes the friendship and our mutual friends.
    - As User4:
        - Go to User1's profile.
            - **Confirm it shows "1 mutual friend", and clicking it lists User3.**
    - As User1:
        - Go to User3's profile, click "Block", then "Yes".
            - **Confirm User3 is no longer in your Friends list.**
    - As User4:
        - After a few seconds, reload User1's profile.
            - **Confirm it no longer shows a mutual friend.**

- [ ] As a site moderator, I'm not offered "Block" on profiles.
    - As a site moderator:
        - Go to User1's profile.
            - **Confirm there's no "Block" button.**
