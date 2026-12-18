/******************************************************************************
 * Files in public/ are loaded from the site's host, since the apps' bundle
 * doesn't have them.
 ******************************************************************************/

jest.mock('/logger', () => ({
    __esModule: true,
    default: { error: jest.fn(), warn: jest.fn(), info: jest.fn(), debug: jest.fn(), verbose: jest.fn() }
}))

import logger from '/logger'

import { getPublicUrl } from '/lib/hooks/usePublicUrl'

describe('getPublicUrl()', function() {
    it('Should give the file\'s address on the host', function() {
        expect(getPublicUrl('https://communities.social', '/about/team/nate-johnson-square.jpg'))
            .toBe('https://communities.social/about/team/nate-johnson-square.jpg')
        expect(getPublicUrl('https://localhost:3000/', '/about/phone-app-group-image.png'))
            .toBe('https://localhost:3000/about/phone-app-group-image.png')
    })

    it('Should give the path itself, and log the error, when the host isn\'t a valid base', function() {
        expect(getPublicUrl(undefined, '/about/team/nate-johnson-square.jpg')).toBe('/about/team/nate-johnson-square.jpg')
        expect(logger.error).toHaveBeenCalled()
    })
})
