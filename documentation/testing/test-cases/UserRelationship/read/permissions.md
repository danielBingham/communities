## [Read UserRelationship](documentation/testing/test-cases/UserRelationship/read/permissions.md)

Cases covering who can read a relationship.

### Permissions

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created.
- [ ] User3 has been created and is a friend of User2 but not of User1.
- [ ] User4 has been created and has not confirmed their email.
- [ ] A site moderator has been created.

#### Permissions on a PENDING relationship

- [ ] The requester **can** view a pending relationship. (covered: integration)
- [ ] The requester **can** view a pending relationship with the path parameters reversed. (covered: integration)
- [ ] The recipient **can** view a pending relationship. (covered: integration)
- [ ] The recipient **can** view a pending relationship with the path parameters reversed. (covered: integration)
- [ ] A third party **cannot** view a pending relationship. (covered: integration)
- [ ] A third party **cannot** view a pending relationship with the path parameters reversed. (covered: integration)
- [ ] A site moderator **cannot** view a pending relationship. (covered: integration)
- [ ] A site moderator **cannot** view a pending relationship with the path parameters reversed. (covered: integration)

#### Permissions on a CONFIRMED relationship

- [ ] The requester **can** view a confirmed relationship. (covered: integration)
- [ ] The requester **can** view a confirmed relationship with the path parameters reversed. (covered: integration)
- [ ] The accepter **can** view a confirmed relationship. (covered: integration)
- [ ] The accepter **can** view a confirmed relationship with the path parameters reversed. (covered: integration)
- [ ] A third party **cannot** view a confirmed relationship. (covered: integration)
- [ ] A third party **cannot** view a confirmed relationship with the path parameters reversed. (covered: integration)
- [ ] A friend of one participant **cannot** view a confirmed relationship. (covered: integration)
- [ ] A site moderator **cannot** view a confirmed relationship. (covered: integration)
- [ ] A site moderator **cannot** view a confirmed relationship with the path parameters reversed. (covered: integration)

#### Permissions on a BLOCKED relationship

- [ ] The blocker **is** stored as the relationship's owner. (covered: integration)
- [ ] The blocker **can** view a blocked relationship. (covered: integration)
- [ ] The blocker **can** view a blocked relationship with the path parameters reversed. (covered: integration)
- [ ] The blocked user **cannot** view a blocked relationship. (covered: integration)
- [ ] The blocked user **cannot** view a blocked relationship with the path parameters reversed. (covered: integration)
- [ ] A third party **cannot** view a blocked relationship. (covered: integration)
- [ ] A third party **cannot** view a blocked relationship with the path parameters reversed. (covered: integration)
- [ ] A site moderator **cannot** view a blocked relationship. (covered: integration)
- [ ] A site moderator **cannot** view a blocked relationship with the path parameters reversed. (covered: integration)

#### Unconfirmed users

- [ ] A CONFIRMED recipient **can** view a request sent to them. (covered: integration)
- [ ] An UNCONFIRMED recipient **cannot** view a request sent to them. (covered: integration)
- [ ] An UNCONFIRMED recipient **cannot** view it with the path parameters reversed. (covered: integration)
- [ ] A confirmed requester **can** still view the request they sent. (covered: integration)
