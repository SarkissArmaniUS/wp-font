import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { jsonResponse } from '../test/fixtures'

const fetchMock = vi.fn()
const payload = { post_id: 5, counts: { like: 1, love: 0, insight: 0 }, mine: 'like' }

// The config reads VITE_WP_URL at import time, so import fresh per test.
async function loadApi(url = 'http://wp.test') {
  vi.resetModules()
  vi.stubEnv('VITE_WP_URL', url)
  return import('./reactions')
}

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

describe('reactions api', () => {
  it('reads counters with GET', async () => {
    fetchMock.mockResolvedValue(jsonResponse(payload))
    const { fetchReactions } = await loadApi()

    expect(await fetchReactions(5)).toEqual(payload)
    const [url, options] = fetchMock.mock.calls[0]
    expect(url).toBe('http://wp.test/wp-json/wpfront/v1/reactions/5')
    expect(options.method).toBe('GET')
  })

  it('sends the reaction as JSON with POST', async () => {
    fetchMock.mockResolvedValue(jsonResponse(payload))
    const { addReaction } = await loadApi()

    await addReaction(5, 'like')
    const [, options] = fetchMock.mock.calls[0]
    expect(options.method).toBe('POST')
    expect(options.headers).toEqual({ 'Content-Type': 'application/json' })
    expect(JSON.parse(options.body)).toEqual({ reaction: 'like' })
  })

  it('removes a reaction with DELETE', async () => {
    fetchMock.mockResolvedValue(jsonResponse(payload))
    const { removeReaction } = await loadApi()

    await removeReaction(5)
    expect(fetchMock.mock.calls[0][1].method).toBe('DELETE')
  })

  it('throws an error that carries the HTTP status', async () => {
    fetchMock.mockResolvedValue(jsonResponse({}, false, 429))
    const { addReaction } = await loadApi()

    await expect(addReaction(5, 'like')).rejects.toMatchObject({ status: 429 })
  })

  it('fails without a WordPress address', async () => {
    const { fetchReactions } = await loadApi('')
    await expect(fetchReactions(5)).rejects.toThrow('VITE_WP_URL')
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
