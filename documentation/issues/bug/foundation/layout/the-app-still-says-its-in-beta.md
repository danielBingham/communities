---
status: backlog
severity: high
labels: foundation,layout,bug
code:
  - web-application/client/components/header/Footer.js
  - web-application/client/pages/users/views/ContributionView.js
  - web-application/client/components/about/TermsOfService/TermsOfServiceContent.js
---

## The App Still Says It's in Beta

The beta tag came off with the new marketing pages, but some of it is left:

- The footer of every page says "it's currently in Public Beta", with a link
  to `/about/faq#beta`. The FAQ has no such section now, so the link only
  opens the FAQ.
- The Contribution page has a note that starts "Beta:".
- The Terms of Service say that Beta Features "have not yet been subjected to
  the full range of security measures and auditing necessary for a 1.0
  release", and ask people not to share graphic content "during our beta and
  bootstrapping period".

Possible fix: take it out of the footer and the Contribution page with the 1.0
release, and decide whether the terms still say what they should.
