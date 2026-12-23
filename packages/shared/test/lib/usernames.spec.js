const { lib } = require('../../')

const { RESERVED_USERNAMES, isReservedUsername } = lib.usernames

describe('lib.usernames', function() {

    describe('RESERVED_USERNAMES', function() {
        it('Should only have usernames someone could otherwise register', function() {
            // Lowercase, because that's what isReservedUsername() looks for.
            for(const username of RESERVED_USERNAMES) {
                expect(username).toMatch(/^[a-z][a-z0-9\-_]+$/)
            }
        })

        it('Should list each username once', function() {
            const duplicates = RESERVED_USERNAMES.filter((username, index) => RESERVED_USERNAMES.indexOf(username) !== index)
            expect(duplicates).toEqual([])
        })
    })

    describe('isReservedUsername()', function() {
        it('Should reserve every word on the list', function() {
            for(const username of RESERVED_USERNAMES) {
                expect(isReservedUsername(username)).toBe(true)
            }
        })

        it('Should reserve pages, names that could impersonate us, and future features', function() {
            for(const username of [ 'login', 'support', 'communities', 'events' ]) {
                expect(isReservedUsername(username)).toBe(true)
            }
        })

        it('Should ignore case', function() {
            for(const username of [ 'Admin', 'ADMIN', 'Reset-Password' ]) {
                expect(isReservedUsername(username)).toBe(true)
            }
        })

        it('Should allow usernames that only contain a reserved word', function() {
            for(const username of [ 'john-doe', 'admin1', 'the-admin', 'about-jane', 'support-team' ]) {
                expect(isReservedUsername(username)).toBe(false)
            }
        })
    })
})
