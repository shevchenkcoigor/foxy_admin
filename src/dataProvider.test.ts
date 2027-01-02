import type { GetListParams } from 'react-admin'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { dataProvider } from './dataProvider'

// Only the network is faked: react-admin's fetchJson runs for real.
const fetchMock = vi.fn<typeof fetch>()
const removeItem = vi.fn()
const dispatchEvent = vi.fn()

function respond(body: unknown, status = 200) {
    fetchMock.mockImplementation(
        async () => new Response(JSON.stringify(body), { status }),
    )
}

function sentRequests() {
    return fetchMock.mock.calls.map(([input, init]) => ({
        url: String(input),
        method: init?.method ?? 'GET',
        body: init?.body,
        headers: new Headers(init?.headers),
    }))
}

beforeEach(() => {
    vi.resetAllMocks()
    vi.stubGlobal('fetch', fetchMock)
    vi.stubGlobal('localStorage', { getItem: () => 'token', removeItem })
    vi.stubGlobal('window', { dispatchEvent })
})

describe('getList', () => {
    const params: GetListParams = {
        pagination: { page: 2, perPage: 10 },
        sort: { field: 'title', order: 'ASC' },
        filter: { q: 'fox' },
    }

    it('sends filter, sorting and paging with the token', async () => {
        respond({ data: [{ id: 1 }], total: 11 })

        const result = await dataProvider.getList('items', params)

        expect(result).toEqual({ data: [{ id: 1 }], total: 11 })
        const [request] = sentRequests()
        const url = new URL(request.url)
        expect(url.origin + url.pathname).toBe('http://api.test/items')
        expect(Object.fromEntries(url.searchParams)).toEqual({
            q: 'fox',
            order: 'title',
            direction: 'asc',
            page: '2',
            limit: '10',
        })
        expect(request.headers.get('Authorization')).toBe('Bearer token')
    })

    it('sends a descending sort as desc', async () => {
        respond({ data: [], total: 0 })

        await dataProvider.getList('items', {
            ...params,
            sort: { field: 'title', order: 'DESC' },
        })

        const url = new URL(sentRequests()[0].url)
        expect(url.searchParams.get('direction')).toBe('desc')
    })

    it('logs out on 401', async () => {
        respond({}, 401)

        await expect(dataProvider.getList('items', params)).rejects.toThrow(
            'Authentication failed',
        )
        expect(removeItem).toHaveBeenCalledWith('auth')
        expect(dispatchEvent).toHaveBeenCalledOnce()
    })

    it('stays logged in on other errors', async () => {
        respond({ message: 'Boom' }, 500)

        await expect(dataProvider.getList('items', params)).rejects.toThrow(
            'Boom',
        )
        expect(removeItem).not.toHaveBeenCalled()
    })
})

describe('getMany', () => {
    const params = { ids: [1, 2] }

    it('sends every requested id, comma-separated', async () => {
        respond({ data: [{ id: 1 }, { id: 31 }], total: 2 })

        await dataProvider.getMany('users', { ids: [1, 31] })

        const [request] = sentRequests()
        const url = new URL(request.url)
        expect(url.origin + url.pathname).toBe('http://api.test/users')
        expect(Object.fromEntries(url.searchParams)).toEqual({ ids: '1,31' })
        expect(request.headers.get('Authorization')).toBe('Bearer token')
    })

    it('returns the records', async () => {
        respond({ data: [{ id: 1 }] })

        await expect(dataProvider.getMany('items', params)).resolves.toEqual({
            data: [{ id: 1 }],
        })
    })

    it('rejects when a successful response carries an error', async () => {
        respond({ error: 'Not found' })

        await expect(dataProvider.getMany('items', params)).rejects.toThrow(
            'Not found',
        )
    })
})

describe('multi', () => {
    it.each(['POST', 'PUT', 'DELETE'] as const)(
        'sends the items as JSON with %s',
        async (method) => {
            respond({ ok: true })

            const result = await dataProvider.multi('tags', method, {
                items: [{ id: 1 }],
            })

            expect(result).toEqual({ data: { ok: true } })
            const [request] = sentRequests()
            expect(request.url).toBe('http://api.test/tags')
            expect(request.method).toBe(method)
            expect(request.body).toBe('{"items":[{"id":1}]}')
            expect(request.headers.get('Content-Type')).toBe('application/json')
        },
    )
})

// Inherited from ra-data-json-server. Pinned so that #50 can replace it safely.
describe('inherited methods', () => {
    const previousData = { id: 7 }

    it('getOne reads one record', async () => {
        respond({ id: 7 })

        const result = await dataProvider.getOne('items', { id: 7 })

        expect(result).toEqual({ data: { id: 7 } })
        expect(sentRequests()[0].url).toBe('http://api.test/items/7')
    })

    it('create posts the data and takes the id from the response', async () => {
        respond({ id: 7 })

        const result = await dataProvider.create('items', {
            data: { title: 'Fox' },
        })

        expect(result).toEqual({ data: { id: 7, title: 'Fox' } })
        expect(sentRequests()).toMatchObject([
            {
                url: 'http://api.test/items',
                method: 'POST',
                body: '{"title":"Fox"}',
            },
        ])
    })

    it('update puts the data to the record', async () => {
        respond({ id: 7, title: 'Fox' })

        const result = await dataProvider.update('items', {
            id: 7,
            data: { title: 'Fox' },
            previousData,
        })

        expect(result).toEqual({ data: { id: 7, title: 'Fox' } })
        expect(sentRequests()).toMatchObject([
            {
                url: 'http://api.test/items/7',
                method: 'PUT',
                body: '{"title":"Fox"}',
            },
        ])
    })

    it('delete removes the record', async () => {
        respond({ id: 7 })

        const result = await dataProvider.delete('items', {
            id: 7,
            previousData,
        })

        expect(result).toEqual({ data: { id: 7 } })
        expect(sentRequests()).toMatchObject([
            { url: 'http://api.test/items/7', method: 'DELETE' },
        ])
    })

    it('updateMany puts the data to every record', async () => {
        respond({ id: 7 })

        const result = await dataProvider.updateMany('reviews', {
            ids: [1, 2],
            data: { status: 'accepted' },
        })

        expect(result).toEqual({ data: [7, 7] })
        expect(sentRequests()).toMatchObject(
            [1, 2].map((id) => ({
                url: `http://api.test/reviews/${id}`,
                method: 'PUT',
                body: '{"status":"accepted"}',
            })),
        )
    })

    it('deleteMany removes every record', async () => {
        respond({ id: 7 })

        const result = await dataProvider.deleteMany('items', { ids: [1, 2] })

        expect(result).toEqual({ data: [7, 7] })
        expect(sentRequests()).toMatchObject(
            [1, 2].map((id) => ({
                url: `http://api.test/items/${id}`,
                method: 'DELETE',
            })),
        )
    })
})
