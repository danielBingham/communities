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

// ESM only, which Jest can't load. These tests don't make or check any codes.
jest.mock('otplib', () => ({ generateSecret: jest.fn(), verify: jest.fn() }))

const Logger = require('../../logger')

const MultifactorAuthenticationService = require('../../services/MultifactorAuthenticationService')

const FakeRedis = require('../fixtures/FakeRedis')

const SECOND = 1000
const MINUTE = 60 * SECOND
const HOUR = 60 * MINUTE

const USER_ID = '5c44ce06-1687-4709-b67e-de76c05acb6a'

describe('MultifactorAuthenticationService', function() {

    let service = null

    beforeEach(function() {
        jest.useFakeTimers()

        const logger = new Logger()
        logger.level = -1
        service = new MultifactorAuthenticationService({ config: {}, logger: logger, redis: new FakeRedis() })
        service.userDAO.getUserById = jest.fn(async (id) => ({ id: id, email: 'someone@example.com' }))
        service.emailService.sendWrongCodesAlert = jest.fn(async () => {})
    })

    afterEach(function() {
        jest.useRealTimers()
    })

    describe('recordAttempt()', function() {

        /**
         * Try `count` codes at the same time.
         *
         * @returns {Promise<Array>} How long each has to wait, or null.
         */
        const attempt = async function(count, userId = USER_ID) {
            return await Promise.all(Array.from({ length: count }, () => service.recordAttempt(userId)))
        }

        const countChecked = (waits) => waits.filter((wait) => wait === null).length

        it('Should allow 10 attempts in any 30 seconds, and say to wait 30 seconds', async function() {
            expect(countChecked(await attempt(50))).toBe(10)
            expect(await attempt(1)).toEqual([ '30 seconds' ])

            jest.advanceTimersByTime(30 * SECOND - 1)
            expect(await attempt(1)).toEqual([ '30 seconds' ])
            jest.advanceTimersByTime(1)
            expect(await attempt(1)).toEqual([ null ])
        })

        it('Should allow 30 attempts in any 15 minutes, and say to wait 15 minutes', async function() {
            for (let block = 0; block < 3; block++) {
                expect(countChecked(await attempt(15))).toBe(10)
                jest.advanceTimersByTime(30 * SECOND)
            }
            expect(await attempt(2)).toEqual([ '15 minutes', '15 minutes' ])

            // The first 10 were 15 minutes ago, and the rest weren't.
            jest.advanceTimersByTime(15 * MINUTE - 90 * SECOND)
            expect(countChecked(await attempt(15))).toBe(10)
            expect(await attempt(1)).toEqual([ '15 minutes' ])
        })

        it('Should never allow more than 30 attempts in 15 minutes, however they are spread', async function() {
            const checked = []
            for (let second = 0; second < HOUR / SECOND; second += 5) {
                checked.push(...Array(countChecked(await attempt(3))).fill(second))
                jest.advanceTimersByTime(5 * SECOND)
            }
            for (const start of checked) {
                expect(checked.filter((second) => second >= start && second < start + 15 * 60).length).toBeLessThanOrEqual(30)
                expect(checked.filter((second) => second >= start && second < start + 30).length).toBeLessThanOrEqual(10)
            }
        })

        it('Should count each user separately', async function() {
            expect(countChecked(await attempt(20))).toBe(10)
            expect(countChecked(await attempt(20, 'another-user'))).toBe(10)
        })

        it('Should start again once they enter the right code', async function() {
            expect(countChecked(await attempt(20))).toBe(10)
            await service.clearAttempts(USER_ID)
            expect(countChecked(await attempt(20))).toBe(10)
        })
    })

    describe('recordWrongCode()', function() {

        const recordWrongCodes = async function(count) {
            for (let code = 0; code < count; code++) {
                await service.recordWrongCode(USER_ID)
            }
        }

        it('Should email the user once there have been 10 in a day, and only once a day', async function() {
            await recordWrongCodes(9)
            expect(service.emailService.sendWrongCodesAlert).not.toHaveBeenCalled()

            await recordWrongCodes(1)
            expect(service.emailService.sendWrongCodesAlert).toHaveBeenCalledTimes(1)
            expect(service.emailService.sendWrongCodesAlert).toHaveBeenCalledWith({ id: USER_ID, email: 'someone@example.com' })

            await recordWrongCodes(30)
            expect(service.emailService.sendWrongCodesAlert).toHaveBeenCalledTimes(1)

            jest.advanceTimersByTime(24 * HOUR)
            await recordWrongCodes(10)
            expect(service.emailService.sendWrongCodesAlert).toHaveBeenCalledTimes(2)
        })

        it(`Should email the user when someone enters them slowly enough that they're never refused`, async function() {
            for (let code = 0; code < 10; code++) {
                expect(await service.recordAttempt(USER_ID)).toBeNull()
                await recordWrongCodes(1)
                jest.advanceTimersByTime(HOUR)
            }
            expect(service.emailService.sendWrongCodesAlert).toHaveBeenCalledTimes(1)
        })

        it(`Shouldn't start again when they enter the right code`, async function() {
            await recordWrongCodes(9)
            await service.clearAttempts(USER_ID)
            await recordWrongCodes(1)
            expect(service.emailService.sendWrongCodesAlert).toHaveBeenCalledTimes(1)
        })

        it(`Shouldn't throw when the email can't be sent, and should try again at the next`, async function() {
            service.emailService.sendWrongCodesAlert.mockRejectedValueOnce(new Error('No route to host'))
            await recordWrongCodes(10)
            expect(service.emailService.sendWrongCodesAlert).toHaveBeenCalledTimes(1)

            await recordWrongCodes(2)
            expect(service.emailService.sendWrongCodesAlert).toHaveBeenCalledTimes(2)
        })
    })
})
