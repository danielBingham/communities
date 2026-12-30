/******************************************************************************
 *
 *  Communities -- Non-profit, cooperative social media
 *  Copyright (C) 2022 - 2024 Daniel Bingham
 *
 *  This program is free software: you can redistribute it and/or modify
 *  it under the terms of the GNU Affero General Public License as published
 *  by the Free Software Foundation, either version 3 of the License, or
 *  (at your option) any later version.
 *
 *  This program is distributed in the hope that it will be useful,
 *  but WITHOUT ANY WARRANTY; without even the implied warranty of
 *  MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 *  GNU Affero General Public License for more details.
 *
 *  You should have received a copy of the GNU Affero General Public License
 *  along with this program.  If not, see <https://www.gnu.org/licenses/>.
 *
 ******************************************************************************/

/******************************************************************************
 * The Privacy Statement, by section, for the Privacy page.
 *
 * The document's fields are:
 *  - id: an id for the document.
 *  - title: the page's title.
 *  - documentTitle: the document's full, formal title.
 *  - effective: the date it took effect.
 *  - intro: what comes before its first section.
 *  - sections: its sections, each with
 *     - id: its anchor, for links to it.  Keep them stable: links elsewhere
 *       may point at them.
 *     - title: its title.
 *     - body: its text.
 *
 * This is a legal document: change its text deliberately.
 ******************************************************************************/

export const PRIVACY_STATEMENT = {
    id: 'privacy-statement',
    title: 'Privacy Statement',
    documentTitle: 'Communities General Privacy Statement',
    effective: 'July 21, 2025',
    intro: (
        <>
            <p>Welcome to the Communities Privacy Statement. This is where we describe how we handle your “Personal Data”, which is information that is directly linked or can be linked to you. It applies to the Personal Data that Communities Social, LLC, processes as the “Data Controller” when you interact with websites, applications, and services that display this Statement (collectively, “Services”).</p>
            <h3>Third Party Access and Data Protection</h3>
            <p>When you use third-party extensions, integrations, or follow references and links within our Services, the privacy policies of these third parties apply to any Personal Data you provide or consent to share with them. Their privacy statements will govern how this data is processed.</p>
        </>
    ),
    sections: [
        {
            id: 'personal-data-we-collect',
            title: 'Personal Data We Collect',
            body: (
                <>
                    <p>Personal Data is collected from you directly, automatically from your device, and also from third parties. The Personal Data Communities processes when you use the Services depends on variables like how you interact with our Services, the features you use, and your method of accessing the Services. Below, we detail the information we collect through each of these channels:</p>
                    <h3>From You</h3>
                    <ul>
                        <li>Account Data: We collect certain information when you open an account such as your name, email address, username, or password.</li>
                        <li>User Content and Files: When you use our Services, we collect Personal Data included as part of the information you provide such as text, documents, images, or feedback.</li>
                        <li>Feedback Data: This consists of information you submit through surveys, reviews, or interactive features.</li>
                        <li>Payment Information: For paid contributions, we collect details like name, billing address, and payment specifics.</li>
                        <li>Profile Information: We collect information to create a user profile, which may include a photo, additional email addresses, or biography.</li>
                        <li>Support Data: When you seek customer support, we collect details like logs, text, or multimedia files.</li>
                    </ul>
                    <h3>Automatically</h3>
                    <ul>
                        <li>Links and Content from Other Companies: Our Services may contain links that lead to or embeds from third-party services (such as YouTube). Use of these features may result in data collection. Engaging with this content may automatically send certain browser information to these companies. Please review the privacy statements of these companies for more information.</li>
                        <li>Essential Cookies and Similar Tracking Technologies: We use cookies and similar technologies to provide essential functionality like storing settings and recognizing you while using our Services.</li>
                        <li>Geolocation Information: Depending on the Service's functionality, we collect regional geolocation data.</li>
                        <li>Service Usage Information: We collect data about your interactions with the Services, such as IP address, device information, session details, date and time of requests, device type and ID, operating system and application version, information related to your contributions to repositories, and performance of specific features or Services.</li>
                        <li>Website Usage Data: We automatically log data about your Website interactions, including the referring site, date and time of visit, pages viewed, and links clicked.</li>
                    </ul>
                    <h3>From Third Parties</h3>
                    <ul>
                        <li>Information from Other Users of the Services: Other users may share information about you when they submit posts and comments. </li>
                    </ul>
                </>
            )
        },
        {
            id: 'processing-purposes-how-we-use-your-personal-data',
            title: 'Processing Purposes: How We Use Your Personal Data',
            body: (
                <>
                    <p>The Personal Data we process depends on your interaction and access methods with our Services, including the interfaces, features used, and your preferred access tools. This section details some of the potential ways Communities may process your Personal Data:</p>
                    <ul>
                        <li>Business Operations: We use Personal Data for activities like billing, accounting, and compensation. This includes creating aggregated statistical data for internal reporting, financial reporting, revenue planning, capacity planning, and forecast modeling (including product strategy).</li>
                        <li>Communication: We use Personal Data to inform you about new Services, features, and other pertinent information. This also includes sending confirmations, invoices, technical notices, updates, security alerts, and administrative messages.</li>
                        <li>Inference: We generate new information from other data we collect to derive likely preferences or other characteristics. </li>
                        <li>Personalization: We use Personal Data to customize the Service to your preferences and to ensure a seamless and consistent user experience.</li>
                        <li>Safety and Security: To promote safety, integrity, and security across our Services, we process Personal Data, using both automated and, at times, manual techniques for abuse detection, prevention, and violations of terms of service.</li>
                        <li>Service Provision: We use Personal Data to deliver and update our Services as configured and used by You, and to make ongoing personalized experiences and recommendations.</li>
                        <li>Troubleshooting: We use Personal Data to identify and resolve technical issues.</li>
                        <li>Ongoing Service Performance: Personal Data helps us keep the Services up to date and performant, and meet user productivity, reliability, efficacy, quality, privacy, accessibility and security needs.</li>
                        <li>Complying with and resolving legal obligations: including responding to Data Subject Requests for Personal Data processed by Communities as Controller (for example website data), tax requirements, agreements and disputes.</li>
                    </ul>
                    <p>When carrying out these activities, Communities practices data minimization and uses the minimum amount of Personal Information required.</p>
                </>
            )
        },
        {
            id: 'sharing-of-personal-data',
            title: 'Sharing of Personal Data',
            body: (
                <>
                    <p>We may share Personal Data with the following recipients:</p>
                    <ul>
                        <li>Abuse and Fraud Prevention Entities: We may disclose Personal Data based on a good faith belief it is needed to prevent fraud, abuse, or attacks on our Services, or to protect the safety of Communities and our users.</li>
                        <li>Competent Authorities: We may disclose Personal Data to authorized law enforcement, regulators, courts, or other public authorities in response to lawful requests or to protect our rights and safety.</li>
                        <li>Subprocessors and Service Providers: We may use vendors to provide services on our behalf, including hosting, marketing, advertising, social, analytics, support ticketing, credit card processing, or security services. They are bound by contractual obligations to ensure the security, privacy, and confidentiality of your information. </li>
                        <li>Other Users and the Public: Depending on your account settings, we may share Personal Data with other users of the Services and the public. You control what information is made public. To adjust your settings, visit User Settings in your profile. Please be aware that any information you share in a collaborative context may become publicly accessible.</li>
                    </ul>
                </>
            )
        },
        {
            id: 'our-use-of-cookies-and-tracking-technologies',
            title: 'Our use of cookies and tracking technologies',
            body: (
                <>
                    <h3>Cookies and tracking technologies</h3>
                    <p>Communities uses cookies to provide, secure and improve our Service or to develop new features and functionality of our Service. For example, we use them to (i) keep you logged in, (ii) remember your preferences, (iii) identify your device for security and fraud purposes, including as needed to maintain the integrity of our Service, (iv) compile statistical reports, and (v) provide information and insight for future development of Communities. </p>

                    <p>Communities does not currently use any non-essential cookies. Communities uses session cookies in order to keep you logged in to your account.  We may add additional cookies to support future features as needed, but if we do we will update this Privacy Statement.</p>
                </>
            )
        },
        {
            id: 'our-subprocessors-and-service-providers',
            title: 'Our Subprocessors and Service Providers',
            body: (
                <>
                    <h3>Our Subprocessors and Service Providers currently consist of:</h3>
                    <ul>
                        <li>Amazon Web Services (AWS): Hosting and cloud infrastructure provider.</li>
                        <li>PostMark: Email provider.</li>
                        <li>Stripe: Billing and payments provider.</li>
                        <li>Sentry: Error tracking and logging provider.</li>
                        <li>Capgo: Mobile app update tool and app usage statistics.</li>
                    </ul>
                    <p>We may add additional providers as needed.  We will update this list if and when they are added.</p>
                </>
            )
        },
        {
            id: 'security-and-retention',
            title: 'Security and Retention',
            body: (
                <>
                    <p>Communities uses appropriate administrative, technical, and physical security controls to protect your Personal Data. We’ll retain your Personal Data as long as your account is active and as needed to fulfill contractual obligations, comply with legal requirements, resolve disputes, and enforce agreements. The retention duration depends on the purpose of data collection and any legal obligations.</p>
                    <p>Communities uses administrative, technical, and physical security controls where appropriate to protect your Personal Data.</p>
                </>
            )
        },
        {
            id: 'information-for-minors',
            title: 'Information for Minors',
            body: (
                <>
                    <p>Our Services are not intended for individuals under the age of 18. We do not intentionally gather Personal Data from such individuals. If you become aware that a minor has provided us with Personal Data, please notify us at <a href="mailto:contact@communities.social">contact@communities.social</a></p>
                </>
            )
        },
        {
            id: 'changes-to-our-privacy-statement',
            title: 'Changes to Our Privacy Statement',
            body: (
                <>
                    <p>Communities may periodically revise this Privacy Statement. If there are material changes to the statement, we will provide at least 30 days prior notice by updating our website or sending an email to your primary email address associated with your Communities account.</p>
                </>
            )
        }
    ]
}
