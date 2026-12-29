const PostDAO = require('../../daos/PostDAO')

describe('PostDAO', function() {

    const core = {
        database: {
            query: jest.fn()
        }
    }

    beforeEach(function() {
        core.database.query.mockReset()
    })

    describe('selectPosts()', function() {
        it('Should select every reaction by default', async function() {
            core.database.query.mockResolvedValue({ rows: [] })

            const dao = new PostDAO(core)
            await dao.selectPosts({ where: 'posts.id = $1', params: [ 'post-1' ] })

            const [ sql, params ] = core.database.query.mock.calls[0]
            expect(params).toEqual([ 'post-1' ])
            expect(sql).not.toMatch(/post_reactions\.user_id/)
        })

        it('Should leave hidden users out of the join, not the posts', async function() {
            core.database.query.mockResolvedValue({ rows: [] })

            const dao = new PostDAO(core)
            await dao.selectPosts({ where: 'posts.id = $1', params: [ 'post-1' ], hideReactionsFrom: [ 'user-2' ] })

            const [ sql, params ] = core.database.query.mock.calls[0]
            expect(params).toEqual([ 'post-1', [ 'user-2' ] ])
            expect(sql).toMatch(/LEFT OUTER JOIN post_reactions ON posts\.id = post_reactions\.post_id AND post_reactions\.user_id != ALL\(\$2::uuid\[\]\)/)
            expect(sql).toMatch(/WHERE posts\.id = \$1\s+ORDER BY/)
        })

        it(`Should number the hidden users after the page's posts, and leave the caller's params alone`, async function() {
            core.database.query.mockResolvedValueOnce({ rows: [ { id: 'post-1' } ] })
            core.database.query.mockResolvedValueOnce({ rows: [] })

            const params = [ 'author' ]
            const dao = new PostDAO(core)
            await dao.selectPosts({ where: 'posts.user_id = $1', params: params, page: 1, hideReactionsFrom: [ 'user-2' ] })

            expect(core.database.query.mock.calls[0][1]).toEqual([ 'author' ])
            const [ sql, selectParams ] = core.database.query.mock.calls[1]
            expect(selectParams).toEqual([ 'author', [ 'post-1' ], [ 'user-2' ] ])
            expect(sql).toMatch(/post_reactions\.user_id != ALL\(\$3::uuid\[\]\)/)
            expect(sql).toMatch(/posts\.id = ANY\(\$2::uuid\[\]\)/)
            expect(params).toEqual([ 'author' ])
        })
    })
})
