---
status: backlog
severity: medium
labels: foundation,layout,bug
gh-issue: 418
code:
  - web-application/client/layouts
  - web-application/client/components/ui/List/ListGridContent.css
  - web-application/client/components/generic/modal/Modal.css
  - web-application/client/components/AreYouSure.css
---

## Pages Are Wider Than the Smallest Phones

On a screen narrower than 360 pixels, every page scrolls sideways. The layouts
have a `min-width` of 360px. The people and group lists are worse, up to 60
pixels over at 320, because their rows have a `min-width` of 360px of their
own, inside the page's padding.

At 360 pixels and up everything fits, so it's only the smallest phones, and
people who have made everything larger in their phone's display settings.

Possible fix: take out the fixed minimums below 360px, and let the badges in
the lists stack.
