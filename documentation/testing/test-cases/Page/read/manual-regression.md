## [Read Page: Public Pages](documentation/testing/test-cases/Page/read/manual-regression.md)

Cases covering the pages anyone can open without an account (the welcome page,
the login, registration and password reset pages, and the about pages), the
metadata the server puts in each page for link previews, and addresses that
aren't pages.

News posts themselves are covered in [Read News](documentation/testing/test-cases/News/read/).

### [Smoke Test](documentation/testing/test-cases/Page/read/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] User1 has been created.
- [ ] At least four news posts have been published.

#### Cases

- [ ] As a visitor without an account, a page that needs an account shows the welcome page.
    - As an unauthenticated visitor:
        - Go to `/friends`.
            - **Confirm the welcome page shows, opening with "A social network you can trust".**

- [ ] As a user, an address that isn't a page shows the not-found page.
    - As User1:
        - Go to `/no-such-page-anywhere`.
            - **Confirm the app shows "404 Error: Not Found".**

- [ ] As a visitor, every About page closes with the "Learn more" menu.
    - As an unauthenticated visitor:
        - Go to `/about`, and open each page from the About menu at the top.
            - **Confirm each page ends with a thin aqua band: "Learn more", then the About menu's links, with the page you're on highlighted.**
        - Click "FAQ" in that band.
            - **Confirm the FAQ page shows.**
        - Go to `/about/news/not-a-post`.
            - **Confirm the "Learn more" band shows under the page's error.**

- [ ] As a user, I can open the about pages while logged in.
    - As User1:
        - Go to `/about` and open each page from the About menu.
            - **Confirm each page shows.**

#### The welcome page

- [ ] As a visitor without an account, the welcome page opens with ways to sign up or log in.
    - As an unauthenticated visitor:
        - Go to the site's root.
            - **Confirm the page opens with "A social network you can trust", with Sign up and Log in buttons, and the app on a phone below them.**
            - **Confirm the page has no login form.**
        - Click "Sign up".
            - **Confirm the registration page shows.**
        - Go back, and click "Log in".
            - **Confirm the login page shows.**

- [ ] As a visitor without an account, the welcome page shows who Communities is accountable to and what it's built for.
    - As an unauthenticated visitor:
        - Go to the site's root, and scroll down.
            - **Confirm a white section headed "Accountable to you" shows its four points, with a ballot box.**
            - **Confirm an aqua section headed "Built for Connection, not distraction" shows its four points, with the app's groups on a phone.**
        - Repeat at a phone's width, and at 1500px wide or more.
            - **Confirm on a phone each section shows its picture, then its heading, then its points, and nothing runs off the side of the screen.**
            - **Confirm at 1500px or more each section's picture and points sit side by side.**

- [ ] As a visitor without an account, the welcome page closes with ways to join, get the app, or learn more.
    - As an unauthenticated visitor:
        - Go to the site's root, and scroll to the bottom.
            - **Confirm a navy band headed "Join us and help shape it" shows Sign up and Log in buttons, and the app store badges.**
            - **Confirm the page ends with a thin aqua band: "Learn more", then the About menu's links.**
        - Click "Sign up" in the navy band.
            - **Confirm the registration page shows.**
        - Go back, and click "Log in" in the navy band.
            - **Confirm the login page shows.**
        - Go back, and click the Google Play badge.
            - **Confirm Communities' page on Google Play shows.**
        - Go back, and click the App Store badge.
            - **Confirm Communities' page on the App Store shows.**
        - Go back, and click "FAQ" in the About menu.
            - **Confirm the FAQ page shows.**

#### The login, registration and password reset pages

- [ ] As a visitor without an account, the login, registration and password reset pages open with their heading, and their form in a card under it.
    - As an unauthenticated visitor:
        - Go to `/login`.
            - **Confirm the page opens with "Log in to Communities" on a light blue band, which runs up behind the header.**
            - **Confirm the login form shows in a white card over the band's lower edge, without a heading of its own.**
        - Click "Sign Up" in the card.
            - **Confirm the page opens with "Sign up for Communities", with the registration form in a wider card.**
        - Go to `/login`, and click "Forgot password?".
            - **Confirm the page opens with "Reset your password", with the form to request a reset link in the card.**
        - Open each of the three pages at a phone's width.
            - **Confirm the card fits the screen, with a margin on each side.**

- [ ] In the apps, the welcome screen names its login form.
    - As an unauthenticated visitor, in the iOS or Android app:
        - Open the app.
            - **Confirm the logo shows, then "Log in to Communities" over the login form.**

#### Links that open the apps

- [ ] As a user of the mobile app, a link to Communities opens its page in the app.
    - As User1, logged in to the iOS or Android app:
        - Close the app completely.
        - From another app, such as Messages, open a link to a post.
            - **Confirm the app opens on the post.**

- [ ] As a user of the mobile app, links still open their page after I've been away from the app.
    - As User1, logged in to the iOS or Android app:
        - Go to the phone's home screen and back to the app, twice.
        - From another app, open a link to a post.
            - **Confirm the app shows the post.**
        - From another app, open a link to a comment on another post.
            - **Confirm the app shows that post.**

#### The About page

- [ ] As anyone, the About page shows the latest news.
    - As an unauthenticated visitor:
        - Go to `/about`.
            - **Confirm Latest News shows the three newest posts, newest first, each with its date.**
            - **Confirm the older posts don't show.**
        - Open one of the posts.
            - **Confirm the post shows.**

- [ ] As anyone, the About page shows everyone on the Team page.
    - As an unauthenticated visitor:
        - Go to `/about`.
            - **Confirm "The people building it" shows Daniel Bingham, then each member of the Advisory Board, in the Team page's order, each with their photo and role.**
        - Click "Meet the team".
            - **Confirm the Team page shows.**

- [ ] As anyone, the About page's links go where they say.
    - As an unauthenticated visitor:
        - Go to `/about`, and click each of the links under the opening heading.
            - **Confirm each scrolls the page to the section it names.**
        - Click "Read the operating agreement".
            - **Confirm the Operating Agreement page shows.**
        - Go back, and click "Join the advisory board".
            - **Confirm the Team page shows, scrolled to "Join our Advisory Board".**
        - Go back, and click "Join and chip in what you can".
            - **Confirm the registration page shows.**
    - As User1:
        - Go to `/about`, and click "Chip in what you can".
            - **Confirm the Contribution page shows.**
        - Go back.
            - **Confirm the closing button reads "Chip in what you can", rather than "Join Communities".**

- [ ] As a user with Dark Mode on, the About pages, and the registration and password reset pages, stay in the light theme.
    - As User1:
        - Turn on Dark Mode in Account > Preferences.
        - Go to `/about`, then open each page from the About menu.
            - **Confirm each page shows in the light theme, and the header over it is readable.**
        - Go to `/register`, then to `/reset-password-request`.
            - **Confirm each page shows in the light theme, and the header over it is readable.**
        - Go to Feeds.
            - **Confirm the page shows in the dark theme.**
        - Turn Dark Mode back off.

#### The FAQ

- [ ] As anyone, the FAQ shows a short answer to each question, and opens to the full one.
    - As an unauthenticated visitor:
        - Go to `/about/faq`.
            - **Confirm each question shows under its topic, with its short answer, and none is open.**
        - Click a question.
            - **Confirm its full answer opens under its short answer, and its button reads "Hide".**
        - Click a second question.
            - **Confirm both stay open.**
        - Click the first question again.
            - **Confirm its full answer closes, and the second stays open.**
        - Open "How is it currently structured?", and click "operating agreement" in its answer.
            - **Confirm the Operating Agreement page shows.**
        - Go back to `/about/faq`, and without opening it, find "How do I appeal a moderation decision?".
            - **Confirm the email address in its short answer is an underlined link, and the short answer reads as one paragraph.**
        - Click "apply to join the Advisory Board" in the short answer to "How do I help write the constitution?".
            - **Confirm the Team page shows, scrolled to "Join our Advisory Board".**

- [ ] As anyone, I can search the FAQ.
    - As an unauthenticated visitor:
        - Go to `/about/faq`, and type `enshittification` in the search.
            - **Confirm only "Is it federated or decentralized with an open protocol?" shows, under its topic, and the page says 1 of the FAQ's questions matches.**
        - Search for `sliding scale`, which is only in a full answer.
            - **Confirm only "How is it funded?" shows.**
        - Search for `quantum zebra`.
            - **Confirm no questions show, and the page says none match.**
        - Clear the search.
            - **Confirm every question shows again.**

- [ ] As anyone, a link to a question on the FAQ opens it.
    - As an unauthenticated visitor:
        - Go to `/about/faq#how-is-it-funded`.
            - **Confirm the page scrolls to "How is it funded?", with its full answer open.**
        - Click "Still have a question?"'s Communities Feedback and Discussion link.
            - **Confirm the group's page shows.**

#### The Team page

- [ ] As anyone, the Team page shows the founder, the Advisory Board, and how to join.
    - As an unauthenticated visitor:
        - Go to `/about/team`.
            - **Confirm the About menu shows in the page's opening, with Team highlighted.**
            - **Confirm Daniel Bingham shows first, with his photo, his role and his bio.**
            - **Confirm the Advisory Board shows next, each member with their photo and bio.**
            - **Confirm "Join our Advisory Board" shows last, with a button to email contact@communities.social.**
        - Click a link in Daniel Bingham's bio.
            - **Confirm it opens in a new tab.**

- [ ] As anyone, a link to a person on the Team page lands on them.
    - As an unauthenticated visitor:
        - Go to `/about/team#daniel-bingham`.
            - **Confirm the Team page shows, scrolled to Daniel Bingham.**

#### The legal pages

- [ ] As anyone, the Terms of Service show their contents, and each section's short version.
    - As an unauthenticated visitor:
        - Go to `/about/tos`.
            - **Confirm the About menu shows in the page's opening, with Terms highlighted.**
            - **Confirm the page says when the Terms took effect, and about how long they take to read.**
            - **Confirm the contents list sections A to P.**
        - Click "Payment" in the contents.
            - **Confirm the page scrolls to Section I, Payment.**
            - **Confirm its short version shows under its heading, set apart from its text.**
        - Click "Back to contents" at the end of the section.
            - **Confirm the page scrolls back to the contents.**

- [ ] As anyone, the Privacy Statement and the Operating Agreement show their contents.
    - As an unauthenticated visitor:
        - Go to `/about/privacy`.
            - **Confirm the contents list its eight sections, without numbers.**
        - Go to `/about/operating-agreement`.
            - **Confirm the contents list Articles I to IX, and each article shows its short version.**

#### The Contact page

- [ ] As anyone, the Contact page shows how to reach us in the open, or privately.
    - As an unauthenticated visitor:
        - Go to `/about/contact`.
            - **Confirm the About menu shows in the page's opening, with Contact highlighted.**
            - **Confirm "In the open" points to the Communities Feedback and Discussion group, and to GitHub.**
            - **Confirm "Privately" shows contact@communities.social, and when we reply.**
            - **Confirm the page says you need an account to see the group, with links to log in and to join.**
        - Click "Open an issue".
            - **Confirm Communities' issues on GitHub open in a new tab.**
        - Click "Go to the group".
            - **Confirm the login form shows.**
    - As User1:
        - Go to `/about/contact`.
            - **Confirm the page doesn't say you need an account.**
        - Click "Go to the group".
            - **Confirm the Communities Feedback and Discussion group shows.**

- [ ] As anyone, I can copy the email address on the Contact page.
    - As an unauthenticated visitor:
        - Go to `/about/contact`, and click the copy button beside the email address.
            - **Confirm the button turns green with a check, and says the address was copied.**
            - **Confirm pasting gives contact@communities.social.**
            - **Confirm the button goes back to normal after a moment.**
