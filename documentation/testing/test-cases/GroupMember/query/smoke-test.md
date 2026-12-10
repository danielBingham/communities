## [Query GroupMember](documentation/testing/test-cases/GroupMember/query/smoke-test.md)

Cases covering searching or browsing for GroupMembers.

### Smoke Test

#### Pre-requisites

- [ ] A Public Group, Public Group, and a Private Group, Private Group, have
      been created.
- [ ] User2 has been created and added as a moderator of each group.
- [ ] User3 has been created and added as a member of each group.
- [ ] User7 has been created and is a non-member of all groups.
- [ ] Each group has more members than fit on a single page, along with
      pending invitations, pending requests and banned users.

#### Cases

- [ ] As a member, I can browse the member lists of a group. (partially covered: e2e)
    - NOTE: The end-to-end test checks the Members and Administrators lists,
      but not paging: a page holds 20 members, and a test run has fewer
      users than that who can join a group.
    - As User3:
        - Visit Public Group -> Members.
            - **Confirm the Members list loads.**
            - **Confirm the Administrators list loads.**
        - Page through a list longer than one page.
            - **Confirm paging works and no member appears twice.**

- [ ] As a group moderator, I can browse the pending and banned lists. (covered: e2e)
    - As User2:
        - Visit Private Group -> Members.
            - **Confirm the Invitations list loads.**
            - **Confirm the Requests list loads.**
            - **Confirm the Banned Users list loads.**

- [ ] As a non-member, I **cannot** browse the member lists of a Private Group. (covered: integration)
