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
const crypto = require('node:crypto')

const Handlebars = require('handlebars')

const Limiter = require('../lib/Limiter')

const ServiceError = require('../errors/ServiceError')

// How many emails anyone can ask us to send to an address, in how long. It's no
// longer than a password reset link works for (see TokenService), so someone
// who's reached the limit has links that still work.
const MAX_REQUESTS = 10
const REQUESTS_PERIOD = 15 * 60 * 1000

module.exports = class EmailService {

    constructor(core) {
        this.core = core 

        this.logger = core.logger
        this.config = core.config

        this.limiter = new Limiter(core)
    }

    /**
     * Ask whether we can send another email to `email` that someone asked for,
     * such as a password reset, and count it if so. It's so that nobody can
     * use us to flood someone's inbox.
     *
     * Ask before finding out whether `email` has an account, and ask whether
     * or not it does, so that the answer doesn't say which.
     *
     * @param {string} email
     *
     * @returns {Promise<boolean>}
     */
    async recordRequest(email) {
        // Don't keep people's emails in Redis.
        const hash = crypto.createHash('sha256').update(email.trim().toLowerCase()).digest('hex')
        const entry = await this.limiter.take(`web-application:limit:emails:${hash}`, MAX_REQUESTS, REQUESTS_PERIOD)
        return entry !== null
    }

    /**
     * Send a message through the configured email driver
     * (`core.emailDriver`, see services/email).
     *
     * @param {Object} data A Postmark-shaped message: From, To, Subject,
     * HtmlBody, MessageStream. Every driver takes this shape.
     *
     * @throws {ServiceError} `invalid-email` when the recipient address is
     * known to be bad, otherwise `email-failed`.
     */
    async sendEmail(data) {
        try {
            await this.core.emailDriver.send(data)
        } catch (error) {
            this.logger.error(error)

            if ( error instanceof ServiceError ) {
                throw error
            }
            throw new ServiceError('email-failed',
                `Attempt to send an email failed with message: ${error.message}.`)
        }
    }

    async sendNotificationEmail(address, subject, body) {
        await this.sendEmail({
            "From": "no-reply@communities.social",
            "To": address,
            "Subject": subject,
            "HtmlBody": body,
            "MessageStream": "notifications"
        })
    }

    /**
     * Send someone the link that confirms their email.
     *
     * It doesn't have their name in it, or anything else they've told us.
     * Anyone can register with anyone's email, so they could have us send
     * whatever they like to whoever they like.
     *
     * @param {User} user
     * @param {string} token
     *
     * @returns {Promise<void>}
     */
    async sendEmailConfirmation(user, token) {
        const searchParams = new URLSearchParams({ token: token })
        const relativeUrl = `email-confirmation?${searchParams.toString()}`
        const confirmationLink = new URL(relativeUrl, this.config.host).href


        const bodyTemplateString = `
<html>
<head></head>
<body>
<div>
<p>Hello!</p>
<p>Your confirmation token is:</p>
<p>{{ token }}</p>
<p>You can confirm your email address by following this link: <a href="{{ confirmationLink }}">Confirm Email</a></p>
<p>Cheers,</p>
<p>The Communities Team</p>
</div>
</body>
</html>
`
        const bodyTemplate = Handlebars.compile(bodyTemplateString)
        const body = bodyTemplate({
            token: token,
            confirmationLink: confirmationLink
        })

        await this.sendEmail({
            "From": "no-reply@communities.social",
            "To": user.email,
            "Subject": "[Communities] Please confirm your email",
            "HtmlBody": body,
            "MessageStream": "email-confirmation"
        })
    }

    /**
     * Send someone a link to reset their password. It doesn't have their name
     * in it, for the same reason as sendEmailConfirmation().
     *
     * @param {User} user
     * @param {string} token
     *
     * @returns {Promise<void>}
     */
    async sendPasswordReset(user, token) {
        const searchParams = new URLSearchParams({ token: token })
        const relativeUrl = `reset-password?${searchParams.toString()}`
        const resetLink = new URL(relativeUrl, this.config.host).href

        const bodyTemplateString = `
<html>
<head></head>
<body>
<div>
<p>Hello,</p>
<p>Someone requested a password reset for your Communities account.</p>
<p>If this was you, please use the following link to reset your password: <a href="{{ resetLink }}">Reset Password</a></p>
<p>Cheers,</p>
<p>The Communities Team</p>
</div>
</body>
</html>
`
        const bodyTemplate = Handlebars.compile(bodyTemplateString)
        const body = bodyTemplate({ resetLink: resetLink })


        await this.sendEmail({
            "From": "no-reply@communities.social",
            "To": user.email,
            "Subject": "[Communities] Please reset your password",
            "HtmlBody": body,
            "MessageStream": "password-reset"
        })
    }

    async sendInvitation(inviter, user, token) {
        const searchParams = new URLSearchParams({ token: token })
        const relativeUrl = `accept-invitation?${searchParams.toString()}`
        const invitationLink = new URL(relativeUrl, this.config.host).href

        const bodyTemplateString = `
<html>
<head></head>
<body>
<div>
<p>Hello {{ name }},</p>
<p>You have been invited to join Communities by {{ inviter.name }}!</p>
<p>Communities is a non-profit, cooperative social media platform built to help users build community, connect, and organize.</p>
<p>We're currently in public beta.  If you'd like to join, click the following link: <a href="{{ invitationLink }}">Accept Invitation</a></p>
<p>Cheers!</p>
<p>The Communities Team</p>
</div>
</body>
</html>`
        const bodyTemplate = Handlebars.compile(bodyTemplateString)
        const body = bodyTemplate({ 
            name: user.email.substring(0, user.email.indexOf('@')),
            inviter: inviter,
            invitationLink: invitationLink
        })

        const subjectTemplateString = `[Communities] ${inviter.name} invites you to join Communities`
        const subjectTemplate = Handlebars.compile(subjectTemplateString)
        const subject = subjectTemplate({ inviter: inviter })

        await this.sendEmail({
            "From": "no-reply@communities.social",
            "To": user.email,
            "Subject": subject,
            "HtmlBody": body,
            "MessageStream": "invitation"
        })
    }

    /**
     * Sends an alert to the user that a recovery code has been used.  Since
     * this is a security alert, it shouldn't go through NotificationService.
     * We don't want the user to be able to turn this off.
     */
    async sendRecoveryCodeUsageAlert(user) {
        const bodyTemplateString = `
<html>
<head></head>
<body>
<div>
<p>Your account has been accessed using one of your MFA Recovery Codes.</p>
<p>If this was you, no further action is necessary.</p>
<p>If this was not you, then your account is likely compromised.  We recommend you change your password.</p>
</div>
</body>
</html>
`
        const bodyTemplate = Handlebars.compile(bodyTemplateString)
        const body = bodyTemplate()

        await this.sendEmail({
            "From": "no-reply@communities.social",
            "To": user.email,
            "Subject": `[Communities] Your Account has been Accessed with an MFA Recovery Code`,
            "HtmlBody": body,
            "MessageStream": "security"
        })
    }

    /**
     * Sends an alert to the user notifying them that their MFA state has
     * changed.  Since this is a security alert, it shouldn't go through
     * NotificationService.  We don't want them to be able to turn this off.
     */
    async sendMFAAlert(user, state) {
        const bodyTemplateString = `
<html>
<head></head>
<body>
<div>
<p>Multifactor Authentication has been {{ state }} on your account.</p>
<p>If this was you, no further action is necessary.</p>
<p>If this wasn't you, your account has probably been compromised.  We recommend changing your password.</p>
</div>
</body>
</html>
`
        const bodyTemplate = Handlebars.compile(bodyTemplateString)
        const body = bodyTemplate({ state: state })

        const subjectTemplateString = `[Communities] Multifactor Authentication has been {{ state }}`
        const subjectTemplate = Handlebars.compile(subjectTemplateString)
        const subject = subjectTemplate({ state: state })

        await this.sendEmail({
            "From": "no-reply@communities.social",
            "To": user.email,
            "Subject": subject,
            "HtmlBody": body,
            "MessageStream": "security"
        })
    }

    /**
     * Sends an alert to the user that someone with their password has been
     * entering wrong multifactor codes. Since this is a security alert, it
     * shouldn't go through NotificationService. We don't want them to be able
     * to turn this off, and recordRequest() doesn't apply to it, or someone
     * could stop it being sent.
     *
     * @param {User} user
     *
     * @returns {Promise<void>}
     */
    async sendWrongCodesAlert(user) {
        const bodyTemplateString = `
<html>
<head></head>
<body>
<div>
<p>Someone has entered the correct password for your Communities account, and then several wrong Multifactor Authentication codes.</p>
<p>If this was you, no further action is necessary.</p>
<p>If this wasn't you, then someone else knows your password.  Multifactor Authentication stopped these attempts, but you should change your password right away, here and anywhere else you use it.</p>
</div>
</body>
</html>
`
        const bodyTemplate = Handlebars.compile(bodyTemplateString)
        const body = bodyTemplate()

        await this.sendEmail({
            "From": "no-reply@communities.social",
            "To": user.email,
            "Subject": `[Communities] Someone may have your password`,
            "HtmlBody": body,
            "MessageStream": "security"
        })
    }

    /**
     * Sends an alert to the user notifying them that their password has
     * changed. Since this is a security alert, it shouldn't go through
     * NotificationService.  We don't want them to be able to turn this off.
     */
    async sendPasswordChangeAlert(user) {
        const bodyTemplateString = `
<html>
<head></head>
<body>
<div>
<p>Your password on Communities has been changed.</p>
<p>If this was you, no further action is necessary.</p>
<p>If this wasn't you, your account has probably been compromised. Please reach out to <a href="contact@communities.social">support</a>!</p>
</div>
</body>
</html>
`
        const bodyTemplate = Handlebars.compile(bodyTemplateString)
        const body = bodyTemplate()

        await this.sendEmail({
            "From": "no-reply@communities.social",
            "To": user.email,
            "Subject": `[Communities] Your password has been changed`,
            "HtmlBody": body,
            "MessageStream": "security"
        })
    }
}


