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
 * The Operating Agreement, by article, for the Operating Agreement page.
 * Its article headings are in title case; the agreement itself set them in
 * capitals.  Its effective date is also in its preamble: keep them the same.
 *
 * The document's fields are:
 *  - id: an id for the document.
 *  - title: the page's title.
 *  - documentTitle: the document's full, formal title.
 *  - effective: the date it took effect.
 *  - numbering: 'article', so article I is "Article I".
 *  - intro: what comes before its first section.
 *  - sections: its sections, each with
 *     - id: its anchor, for links to it.  Keep them stable: links elsewhere
 *       may point at them.
 *     - number: its Roman numeral.
 *     - title: its title.
 *     - short: its short version.
 *     - body: its text.
 *
 * This is a legal document: change its text deliberately.
 ******************************************************************************/

export const OPERATING_AGREEMENT = {
    id: 'operating-agreement',
    title: 'Operating Agreement',
    documentTitle: 'Operating Agreement of Communities Social, LLC',
    effective: 'February 1, 2026',
    numbering: 'article',
    intro: (
        <>
            <p>
                <strong>A Single Member Limited Liability Company with Cooperative Conversion Provisions</strong>
            </p>
            <p>
                This Operating Agreement ("Agreement") is made effective as of February 1, 2026 by Daniel Bingham,
                as the sole member ("Founder" or "Member") of COMMUNITIES SOCIAL, LLC ("Company"), a limited
                liability company organized under the Indiana Business Flexibility Act.
            </p>
        </>
    ),
    sections: [
        {
            id: 'article-i-organization-and-purpose',
            number: 'I',
            title: 'Organization and Purpose',
            short: (
                <>
                    Communities is incorporated
                    as an LLC named COMMUNITIES SOCIAL LLC.  Daniel Bingham is
                    the registered agent. It's purpose is to develop the
                    Communities platform and convert it to a democratically
                    governed cooperative.
                </>
            ),
            body: (
                <>
                    <p>
                        1.1 <strong>Formation.</strong> The Company was formed by filing Articles of Organization with the Indiana
                        Secretary of State on July 22, 2025. The Company's existence shall continue until terminated in
                        accordance with this Agreement or applicable law.
                    </p>
                    <p>
                        1.2 <strong>Name.</strong> The name of the Company is COMMUNITIES SOCIAL LLC.
                    </p>
                    <p>
                        1.3 <strong>Registered Agent.</strong> The Company's registered agent is Daniel
                        Bingham with an address of P.O. Box 164, Bloomington IN, 47402.
                    </p>
                    <p>
                        1.4 <strong>Purpose.</strong> The Company's purpose is to develop, maintain, and
                        operate a software platform and related services, with the
                        ultimate goal of converting to a democratically governed,
                        multi-stakeholder, cooperative structure upon achieving
                        Financial Sustainability as defined herein.
                    </p>
                </>
            )
        },
        {
            id: 'article-ii-membership-interests',
            number: 'II',
            title: 'Membership Interests',
            short: (
                <>
                    Daniel Bingham is the sole owner of Communities.  He may not sell or transfer it except through the cooperative conversion process.
                </>
            ),
            body: (
                <>
                    <p>
                        2.1 <strong>Single Member.</strong> The Company shall have only one member, the
                        Founder. No additional members may be admitted without amending
                        this Agreement, except as may be required for conversion to
                        cooperative structure.
                    </p>
                    <p>
                        2.2 <strong>Membership Interest.</strong> As of the date of this agreement, The
                        Founder owns 100% of the membership interests in the Company.
                    </p>
                    <p>
                        2.3 <strong>Transfer Restrictions.</strong> The Founder may not transfer, assign, or otherwise
                        dispose of membership interests except in connection with the
                        cooperative conversion process outlined in Article VIII.
                    </p>
                </>
            )
        },
        {
            id: 'article-iii-management-and-operations',
            number: 'III',
            title: 'Management and Operations',
            short: (
                <>
                    Daniel Bingham is the
                    manager of Communities. He has the powers necessary to build
                    and operate the platform.  He must use those powers in the manner
                    he reasonably believes gives Communities the best chance of
                    succeeding and becoming a cooperative.
                </>
            ),
            body: (
                <>
                    <p>
                        3.1 <strong>Management Structure.</strong> The Company shall be
                        managed by the Founder, who shall have full, exclusive, and
                        complete authority to manage and control the Company's business
                        and affairs.
                    </p>
                    <p>
                        3.2 <strong>Powers of the Founder.</strong> The Founder shall have all powers
                        necessary or appropriate to carry out the Company's business,
                        including but not limited to:
                    </p>
                    <section className="about-document__subsection">
                        <p>
                            3.2.1 Entering into contracts and agreements
                        </p>
                        <p>
                            3.2.2 Hiring and terminating employees
                        </p>
                        <p>
                            3.2.3 Opening and maintaining bank accounts
                        </p>
                        <p>
                            3.2.4 Borrowing money and granting security interests
                        </p>
                        <p>
                            3.2.5 Acquiring, holding, and disposing of real or fungible property.
                        </p>
                        <p>
                            3.2.6 Making investments on behalf of the Company
                        </p>
                        <p>
                            3.2.7 Filing tax returns and other required documents
                        </p>
                        <p>
                            3.2.8 Maintaining books and records
                        </p>
                        <p>
                            3.2.9 Initiating and managing the cooperative conversion process
                        </p>
                    </section>
                    <p>
                        3.3 <strong>Standard of Care.</strong> The Founder shall manage
                        the Company's affairs in good faith and in a manner reasonably
                        believed to be in the best interests of the Company and its
                        future cooperative structure.
                    </p>
                    <p>
                        3.4 <strong>Fiduciary Duties.</strong> The Founder acknowledges
                        fiduciary duties to the Company and any of its future
                        stakeholders, including the obligation to pursue the
                        cooperative conversion when required.
                    </p>
                </>
            )
        },
        {
            id: 'article-iv-revenue-allocation-and-distributions',
            number: 'IV',
            title: 'Revenue Allocation and Distributions',
            short: (
                <>
                    Contributions are to be
                    spent building and operating the Communities platform and
                    developing the cooperative. Daniel Bingham may pay himself for his
                    labor through distributions provided it doesn't put Communities
                    at risk.
                </>
            ),
            body: (
                <>
                    <p>
                        4.1 <strong>Revenue Allocation.</strong> Company revenues shall be allocated in the following priority order:
                    </p>
                    <section className="about-document__subsection">
                        <p>
                            4.1.1 Maintaining and operating the software platform infrastructure
                        </p>
                        <p>
                            4.1.2 Continued software development of the platform
                        </p>
                        <p>
                            4.1.3 Marketing and promoting the platform
                        </p>
                        <p>
                            4.1.4 Funding legal and professional services for cooperative conversion
                        </p>
                        <p>
                            4.1.5 Building reserves for Financial Sustainability
                        </p>
                        <p>
                            4.1.6 Other ordinary business expenses
                        </p>
                    </section>
                    <p>
                        4.2 <strong>Distributions.</strong> The Founder may authorize distributions at any time and in any amount,
                        provided:
                    </p>
                    <section className="about-document__subsection">
                        <p>
                            4.2.1 The Company can pay its debts as they become due in the ordinary course of business.
                        </p>
                        <p>
                            4.2.2 Adequate working capital is maintained for ongoing operations.
                        </p>
                        <p>
                            4.2.3 The distribution does not impair the Company's ability to achieve Financial Sustainability.
                        </p>
                    </section>
                    <p>
                        4.3 <strong>Tax Distributions.</strong> The Company shall make distributions to
                        the Founder sufficient to enable payment of taxes on allocated
                        income.
                    </p>
                    <p>
                        4.4 <strong>Profit and Loss Allocation.</strong> All profits and losses shall be allocated 100% to the Founder until
                        cooperative conversion.
                    </p>
                </>
            )
        },
        {
            id: 'article-v-books-records-and-reporting',
            number: 'V',
            title: 'Books, Records, and Reporting',
            short: (
                <>
                    We must keep accurate business records and do accounting right.
                </>
            ),
            body: (
                <>
                    <p>
                        5.1 Books and Records. The Company shall maintain complete and accurate books and
                        records of its business and financial affairs.
                    </p>
                    <p>
                        5.2 Accounting Method. The Company shall use generally accepted accounting principles
                        unless otherwise required by law.
                    </p>
                    <p>
                        5.3 Fiscal Year. The Company's fiscal year shall be the calendar year unless otherwise
                        determined by the Founder.
                    </p>
                </>
            )
        },
        {
            id: 'article-vi-taxation',
            number: 'VI',
            title: 'Taxation',
            short: (
                <>
                    Daniel Bingham can make tax decisions for Communities and we're currently taxed as a pass-through entity
                </>
            ),
            body: (
                <>
                    <p>
                        6.1 Tax Election. The Company shall be taxed as a
                        disregarded entity for federal income tax purposes unless
                        (or until) the Founder elects otherwise or conversion to
                        cooperative structure requires different treatment.
                    </p>
                    <p>
                        6.2 Tax Matters. The Founder shall have full authority to
                        make all tax elections and decisions on behalf of
                        the Company.
                    </p>
                </>
            )
        },
        {
            id: 'article-vii-dissolution-and-liquidation',
            number: 'VII',
            title: 'Dissolution and Liquidation',
            short: (
                <>
                    If Communities fails to achieve financial sustainability, we may have to shut it down. When we convert it to a cooperative, we may dissolve this LLC.
                </>
            ),
            body: (
                <>
                    <p>
                        7.1 <strong>Dissolution Events.</strong> The Company shall be dissolved upon:
                    </p>
                    <section className="about-document__subsection">
                        <p>
                            7.1.1 The decision of the Founder (subject to cooperative conversion requirements)
                        </p>
                        <p>
                            7.1.2 Completion of conversion to cooperative structure
                        </p>
                        <p>
                            7.1.3 The death, disability, or incapacity of the Founder (unless business continues)
                        </p>
                        <p>
                            7.1.4 Entry of a decree of judicial dissolution
                        </p>
                        <p>
                            7.1.5 Any other event that terminates the continued membership of the Founder
                        </p>
                    </section>
                    <p>
                        7.2 <strong>Liquidation Priority.</strong> Upon
                        dissolution, the Company's assets shall be liquidated in
                        the following order:
                    </p>
                    <section className="about-document__subsection">
                        <p>
                            7.2.1 Payment of debts and liabilities to creditors
                        </p>
                        <p>
                            7.2.2 Funding of any required cooperative conversion obligations
                        </p>
                        <p>
                            7.2.3 Payment of any remaining amounts to the
                            cooperative (in the event of the conversion) OR the
                            Founder (in the event of non-conversion shutdown)
                        </p>
                    </section>
                </>
            )
        },
        {
            id: 'article-viii-cooperative-conversion',
            number: 'VIII',
            title: 'Cooperative Conversion',
            short: (
                <>
                    We must begin the
                    process to convert Communities to a democratically governed
                    cooperative within 6 months of achieving financial
                    sustainability.  Financial sustainability is defined as "We
                    can pay our bills, including a full time salary for the
                    founder."  We have two years to complete the cooperartive
                    conversation. These deadlines were chosen to ensure we have the
                    breathing room to get the conversion right while still
                    having some deadline that forces us to actually complete
                    it.
                </>
            ),
            body: (
                <>
                    <p>
                        8.1 <strong>Conversion Requirement.</strong> Upon achieving
                        Financial Sustainability, the Founder shall initiate the
                        process to convert the Company to a democratically governed
                        cooperative structure within six (6) months of the
                    Financial Sustainability Determination Date.
                    </p>
                    <p>
                        8.2 <strong>Financial Sustainability Defined.</strong>
                        "Financial Sustainability" means the Company's demonstrated
                        ability to consistently generate sufficient revenue to
                    cover:
                    </p>
                    <section className="about-document__subsection">
                        <p>
                            8.2.1 All platform infrastructure and operational costs
                        </p>
                        <p>
                            8.2.2 A full-time market-rate software engineering salary for the Founder
                        </p>
                        <p>
                            8.2.3 Legal and professional services necessary for the cooperative conversion
                        </p>
                        <p>
                            8.2.4 Basic business operational expenses
                        </p>
                    </section>
                    <p>
                        8.3 <strong>Financial Sustainability Determination.</strong> The Founder
                        shall make a good faith determination of Financial
                        Sustainability based on:
                    </p>
                    <section className="about-document__subsection">
                        <p>
                            8.3.1 Audited or reviewed financial statements
                        </p>
                        <p>
                            8.3.2 Cash flow projections
                        </p>
                        <p>
                            8.3.3 Consultation with qualified accounting professionals
                        </p>
                        <p>
                            8.3.4 Documentation of sustainable revenue streams
                        </p>
                    </section>
                    <p>
                        8.4 <strong>Conversion Process.</strong> The conversion process shall include:
                    </p>
                    <section className="about-document__subsection">
                        <p>
                            8.4.1 Engaging legal counsel specializing in cooperative law
                        </p>
                        <p>
                            8.4.2 Developing cooperative bylaws and governance structure
                        </p>
                        <p>
                            8.4.3 Conducting stakeholder outreach and education
                        </p>
                        <p>
                            8.4.4 Filing necessary documents with appropriate state and federal agencies
                        </p>
                        <p>
                            8.4.5 Transferring assets and operations to the cooperative entity
                        </p>
                        <p>
                            8.4.6 Ensuring compliance with all applicable laws and regulations
                        </p>
                    </section>
                    <p>
                        8.5 <strong>Conversion Timeline.</strong> The conversion process shall be completed within twenty-four (24) months
                        of its initiation or no more than thirty (30) months after the Financial Sustainability Determination
                        Date.
                    </p>
                    <p>
                        8.6 <strong>Founder's Rights During Conversion.</strong> During the conversion process, the Founder shall:
                    </p>
                    <section className="about-document__subsection">
                        <p>
                            8.6.1 Retain management authority until conversion is complete
                        </p>
                        <p>
                            8.6.2 Participate in the design of the cooperative structure
                        </p>
                        <p>
                            8.6.3 Maintain fiduciary duties to the Company and future cooperative
                        </p>
                    </section>
                    <p>
                        8.7 <strong>Conversion Documentation.</strong> All
                        conversion activities shall be thoroughly documented and
                        preserved in Company records.
                    </p>
                </>
            )
        },
        {
            id: 'article-ix-miscellaneous-provisions',
            number: 'IX',
            title: 'Miscellaneous Provisions',
            short: (
                <>
                    Miscellaneous standard
                    legal provisions, plus an amendments clause that
                    prevents us from ripping out the cooperative conversion
                    requirement and a dispute resolution clause requiring
                    disputes to go through mediation first.
                </>
            ),
            body: (
                <>
                    <p>
                        9.1 <strong>Binding Effect.</strong> This Agreement shall be binding upon
                        the Founder and any successors, heirs, assigns, and the
                        future cooperative entity.
                    </p>
                    <p>
                        9.2 <strong>Governing Law.</strong> This Agreement shall be governed by Indiana law.
                    </p>
                    <p>
                        9.3 <strong>Amendments.</strong> This Agreement may be amended only by written instrument signed by the Founder,
                        provided that any proposed amendments shall not impair the cooperative conversion requirements.
                    </p>
                    <p>
                        9.4 <strong>Severability.</strong> If any provision of this Agreement is held invalid or unenforceable, the
                        remainder shall continue in full force and effect.
                    </p>
                    <p>
                        9.5 <strong>Entire Agreement.</strong> This Agreement constitutes the entire agreement and supersedes all prior
                        negotiations, representations, or agreements.
                    </p>
                    <p>
                        9.6 <strong>Notices.</strong> All notices required hereunder shall be in writing and delivered to the addresses set forth
                        above.
                    </p>
                    <p>
                        9.7 <strong>Indemnification.</strong> The Company shall indemnify the Founder for any losses incurred in
                        connection with Company business or cooperative conversion activities, except for acts involving
                        gross negligence or willful misconduct.
                    </p>
                    <p>
                        9.8 <strong>Force Majeure.</strong> Performance delays resulting from circumstances beyond reasonable control,
                        shall not constitute breach of this Agreement.
                    </p>
                    <p>
                        9.9 <strong>Dispute Resolution.</strong> Any disputes arising under this Agreement shall be resolved through the
                        Center for Justice and Mediation (CJAM) in Bloomington, IN.
                    </p>
                </>
            )
        }
    ]
}
