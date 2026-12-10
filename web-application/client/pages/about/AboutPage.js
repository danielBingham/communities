import React from 'react'
import { Outlet } from 'react-router-dom'

import { NavigationMenu, NavigationMenuLink, NavigationSubmenu, NavigationSubmenuLink } from '/components/ui/NavigationMenu'
import { Page, PageBody, PageLeftGutter, PageRightGutter } from '/components/generic/Page'
import Card from '/components/ui/Card'
import './AboutPage.css'

const AboutPage = function() {
    return (
        <Page id="about-page">
            <PageLeftGutter>
                <NavigationMenu className="about-page__menu" ariaLabel="About">
                    <NavigationSubmenu id="About" icon="InformationCircle" title="About" pinLeft={true}>
                        <NavigationSubmenuLink to="/about" icon="InformationCircle" text="About" />
                        <NavigationSubmenuLink to="/about/news" icon="Newspaper" text="News" />
                        <NavigationSubmenuLink to="/about/faq" icon="QuestionMarkCircle" text="FAQ" />
                        <NavigationSubmenuLink to="/about/team" icon="UserGroup" text="Team" />
                    </NavigationSubmenu>
                    <NavigationMenuLink to="/about/contribute" icon="Heart" text="Contribute" />
                    <NavigationSubmenu id="AboutLegal" icon="ClipboardDocumentList" title="Legal">
                        <NavigationSubmenuLink to="/about/tos" icon="ClipboardDocumentCheck" text="Terms" />
                        <NavigationSubmenuLink to="/about/privacy" icon="ShieldCheck" text="Privacy" />
                        <NavigationSubmenuLink to="/about/operating-agreement" icon="ClipboardDocumentList" text="Operating Agreement" />
                    </NavigationSubmenu>
                    <NavigationMenuLink to="/about/contact" icon="Envelope" text="Contact" />
                </NavigationMenu>
            </PageLeftGutter>
            <PageBody className="content">
                <Card className="about-card">
                    <Outlet />
                </Card>
            </PageBody>
            <PageRightGutter>
            </PageRightGutter>
        </Page>
    )
}

export default AboutPage
