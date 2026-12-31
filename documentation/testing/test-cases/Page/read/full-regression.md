## [Read Page: Public Pages](documentation/testing/test-cases/Page/read/full-regression.md)

Cases covering the pages anyone can open without an account (the welcome page
and the about pages), the metadata the server puts in each page for link
previews, addresses that aren't pages, and links to part of a page.

News posts themselves are covered in [Read News](documentation/testing/test-cases/News/read/).

### [Manual Regression](documentation/testing/test-cases/Page/read/manual-regression.md)

### Full Regression

#### Pre-requisites

- [ ] User1 has been created and has made a PRIVATE feed post.
- [ ] A news post with a summary has been published.

#### Link previews

Check each page's metadata by viewing the page's source in the browser. The
metadata is the `<title>` tag and the `og:` and `twitter:` `<meta>` tags.

- [ ] As anyone, the welcome page carries the site's link preview.
    - As an unauthenticated visitor:
        - View the source of the site's root.
            - **Confirm the title is "Communities -- Cooperative Social Media".**
            - **Confirm the description begins "A social media platform that will be a non-profit, cooperative."**
            - **Confirm the image is `/social-sharing-image.png` on the site's host, and the URL is the site's root.**

- [ ] As anyone, the News page carries its own link preview. (covered: integration)
    - As an unauthenticated visitor:
        - View the source of `/about/news`.
            - **Confirm the page title is "News -- Communities".**
            - **Confirm the description is "News and updates from the people building Communities."**

- [ ] As anyone, a news post's page carries the post's link preview. (covered: integration)
    - As an unauthenticated visitor:
        - View the source of the news post's page.
            - **Confirm the page title is the post's title followed by " -- Communities".**
            - **Confirm the description is the post's summary, and the type is "article".**

- [ ] As anyone, a news post that doesn't exist gets the default link preview. (covered: integration)
    - As an unauthenticated visitor:
        - View the source of `/about/news/no-such-post`.
            - **Confirm the page has the site's default title and description.**

- [ ] As a user, other pages carry only the default link preview.
    - As User1:
        - View the source of your PRIVATE post's page, your profile and the
          Friends page.
            - **Confirm each has the site's default title and description.**
            - **Confirm none of them includes any of the post's content or your profile's details.**

#### Links to part of a page

- [ ] As anyone, a link to part of a page shows the page, whatever is after its #. (covered: e2e)
    - As an unauthenticated visitor:
        - Go to `/about#1`, then `/about/team#daniel-bingham?utm_source=newsletter`, then `/about/faq#100%`, each in a new tab.
            - **Confirm each shows its page, from the top.**
        - Go to `/about/faq#how-is-it-funded`.
            - **Confirm the page scrolls to "How is it funded?", with its full answer open.**

- [ ] As a user, I can follow a link in a post to part of a page, whatever is after its #. (covered: e2e)
    - As User1:
        - Create a post with a link to `/about#1` on the site's host, and click the link.
            - **Confirm the About page shows.**
        - Click "FAQ" in the About menu.
            - **Confirm the FAQ page shows.**

#### Mobile apps

- [ ] As a visitor without an account on a mobile app, I see the mobile welcome page.
    - As an unauthenticated visitor on the Android or iOS app:
        - Open the app.
            - **Confirm the Communities logo and the login form show.**

- [ ] As a user on a mobile app, the About pages clear the header.
    - As User1 on the Android or iOS app:
        - Open "about" from the footer, then open each page from the About menu.
            - **Confirm the About menu and the page under it start below the header, not under it.**

### [Permissions](documentation/testing/test-cases/Page/read/permissions.md)
